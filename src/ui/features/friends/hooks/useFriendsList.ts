import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  blockUser,
  fetchFriends,
  removeFriend,
} from "../../../../async/services/friendService";

import type {
  FriendUser,
} from "../../../../types/friend";

import {
  friendKeys,
} from "../queryKeys";

export function useFriendsList(
  enabled = true
) {
  const queryClient =
    useQueryClient();

  const query =
    useQuery({
      queryKey:
        friendKeys.list,

      queryFn:
        fetchFriends,

      enabled,

      staleTime: 30_000,
    });

  const removeFromList = (
    userId: string
  ) => {
    queryClient.setQueryData<
      FriendUser[]
    >(
      friendKeys.list,

      (
        current = []
      ) =>
        current.filter(
          (user) =>
            user._id !==
            userId
        )
    );
  };

  const removeMutation =
    useMutation({
      mutationFn:
        removeFriend,

      onMutate: async (
        userId
      ) => {
        await queryClient.cancelQueries({
          queryKey:
            friendKeys.list,
        });

        const previous =
          queryClient.getQueryData<
            FriendUser[]
          >(
            friendKeys.list
          );

        removeFromList(
          userId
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
          friendKeys.list,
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

  const blockMutation =
    useMutation({
      mutationFn:
        blockUser,

      onMutate: async (
        userId
      ) => {
        await queryClient.cancelQueries({
          queryKey:
            friendKeys.list,
        });

        const previous =
          queryClient.getQueryData<
            FriendUser[]
          >(
            friendKeys.list
          );

        removeFromList(
          userId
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
          friendKeys.list,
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
    friends:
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

    remove:
      removeMutation
        .mutateAsync,

    block:
      blockMutation
        .mutateAsync,

    removingUserId:
      removeMutation.isPending
        ? removeMutation
            .variables
        : null,

    blockingUserId:
      blockMutation.isPending
        ? blockMutation
            .variables
        : null,
  };
}
