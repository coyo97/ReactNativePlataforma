import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  acceptFriendRequest,
  fetchFriendRequests,
  rejectFriendRequest,
} from "../../../../async/services/friendService";

import type {
  FriendUser,
} from "../../../../types/friend";

import {
  friendKeys,
} from "../queryKeys";

export function useFriendRequests(
  enabled = true
) {
  const queryClient =
    useQueryClient();

  const query =
    useQuery({
      queryKey:
        friendKeys.requests,

      queryFn:
        fetchFriendRequests,

      enabled,

      staleTime: 30_000,
    });

  const acceptMutation =
    useMutation({
      mutationFn:
        acceptFriendRequest,

      onMutate: async (
        userId
      ) => {
        await queryClient.cancelQueries({
          queryKey:
            friendKeys.requests,
        });

        const previous =
          queryClient.getQueryData<
            FriendUser[]
          >(
            friendKeys.requests
          );

        queryClient.setQueryData<
          FriendUser[]
        >(
          friendKeys.requests,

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
          friendKeys.requests,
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

  const rejectMutation =
    useMutation({
      mutationFn:
        rejectFriendRequest,

      onMutate: async (
        userId
      ) => {
        await queryClient.cancelQueries({
          queryKey:
            friendKeys.requests,
        });

        const previous =
          queryClient.getQueryData<
            FriendUser[]
          >(
            friendKeys.requests
          );

        queryClient.setQueryData<
          FriendUser[]
        >(
          friendKeys.requests,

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
          friendKeys.requests,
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
    requests:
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

    accept:
      acceptMutation
        .mutateAsync,

    reject:
      rejectMutation
        .mutateAsync,

    acceptingUserId:
      acceptMutation.isPending
        ? acceptMutation
            .variables
        : null,

    rejectingUserId:
      rejectMutation.isPending
        ? rejectMutation
            .variables
        : null,
  };
}
