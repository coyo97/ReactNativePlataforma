import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  acceptFriendRequest,
  cancelFriendRequest,
  rejectFriendRequest,
  searchUsers,
  sendFriendRequest,
} from "../../../../async/services/friendService";

import type {
  FriendUser,
  FriendshipStatus,
} from "../../../../types/friend";

import {
  friendKeys,
} from "../queryKeys";

type SearchAction =
  | "send"
  | "cancel"
  | "accept"
  | "reject";

type SearchActionVariables = {
  userId: string;
  action: SearchAction;
};

function nextStatusForAction(
  action: SearchAction
): FriendshipStatus {
  switch (action) {
    case "send":
      return "request_sent";

    case "accept":
      return "friend";

    case "cancel":
    case "reject":
    default:
      return "none";
  }
}

export function useUserSearch(
  searchTerm: string,
  enabled = true
) {
  const queryClient =
    useQueryClient();

  const normalizedTerm =
    searchTerm.trim();

  const query =
    useQuery({
      queryKey:
        friendKeys.search(
          normalizedTerm
        ),

      queryFn: () =>
        searchUsers(
          normalizedTerm
        ),

      enabled:
        enabled &&
        normalizedTerm.length >=
          2,

      staleTime: 15_000,
    });

  const actionMutation =
    useMutation({
      mutationFn: async ({
        userId,
        action,
      }: SearchActionVariables) => {
        switch (action) {
          case "send":
            await sendFriendRequest(
              userId
            );
            return;

          case "cancel":
            await cancelFriendRequest(
              userId
            );
            return;

          case "accept":
            await acceptFriendRequest(
              userId
            );
            return;

          case "reject":
            await rejectFriendRequest(
              userId
            );
            return;
        }
      },

      onMutate: async ({
        userId,
        action,
      }) => {
        const queryKey =
          friendKeys.search(
            normalizedTerm
          );

        await queryClient.cancelQueries({
          queryKey,
        });

        const previous =
          queryClient.getQueryData<
            FriendUser[]
          >(
            queryKey
          );

        queryClient.setQueryData<
          FriendUser[]
        >(
          queryKey,

          (
            current = []
          ) =>
            current.map(
              (user) =>
                user._id ===
                userId
                  ? {
                      ...user,

                      status:
                        nextStatusForAction(
                          action
                        ),

                      isFriend:
                        action ===
                        "accept",

                      hasSentRequest:
                        action ===
                        "send",

                      hasReceivedRequest:
                        false,
                    }
                  : user
            )
        );

        return {
          previous,
          queryKey,
        };
      },

      onError: (
        _error,
        _variables,
        context
      ) => {
        if (!context) {
          return;
        }

        queryClient.setQueryData(
          context.queryKey,
          context.previous ??
            []
        );
      },

      onSettled: () => {
        void queryClient.invalidateQueries({
          queryKey:
            friendKeys.all,
        });

        void queryClient.invalidateQueries({
          queryKey: [
            "profile",
          ],
        });
      },
    });

  return {
    users:
      query.data ?? [],

    error: query.error,

    isLoading:
      query.isLoading,

    isError:
      query.isError,

    isRefreshing:
      query.isRefetching,

    refresh: () => {
      void query.refetch();
    },

    runAction: (
      userId: string,
      action: SearchAction
    ) =>
      actionMutation.mutateAsync({
        userId,
        action,
      }),

    pendingUserId:
      actionMutation.isPending
        ? actionMutation
            .variables
            ?.userId
        : null,
  };
}
