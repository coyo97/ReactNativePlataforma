import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  fetchBlockedUsers,
  unblockUser,
} from "../../../../async/services/friendService";

import type {
  FriendUser,
} from "../../../../types/friend";

import {
  friendKeys,
} from "../queryKeys";

export function useBlockedUsers(
  enabled = true
) {
  const queryClient =
    useQueryClient();

  const query =
    useQuery({
      queryKey:
        friendKeys.blocked,

      queryFn:
        fetchBlockedUsers,

      enabled,

      staleTime: 30_000,
    });

  const mutation =
    useMutation({
      mutationFn:
        unblockUser,

      onMutate: async (
        userId
      ) => {
        await queryClient.cancelQueries({
          queryKey:
            friendKeys.blocked,
        });

        const previous =
          queryClient.getQueryData<
            FriendUser[]
          >(
            friendKeys.blocked
          );

        queryClient.setQueryData<
          FriendUser[]
        >(
          friendKeys.blocked,

          (
            current = []
          ) =>
            current.filter(
              (user) =>
                user._id !==
                userId
            )
        );

        return {
          previous,
        };
      },

      onError: (
        _error,
        _userId,
        context
      ) => {
        queryClient.setQueryData(
          friendKeys.blocked,
          context?.previous ??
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
    blockedUsers:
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

    unblock:
      mutation.mutateAsync,

    unblockingUserId:
      mutation.isPending
        ? mutation.variables
        : null,
  };
}
