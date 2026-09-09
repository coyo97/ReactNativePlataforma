import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createGroup,
  deleteGroup,
  leaveGroup,
  listGroups,
} from "../../../../async/services/groupService";

import {
  groupKeys,
} from "../groupQueryKeys";

export function useGroups() {
  const queryClient =
    useQueryClient();

  const groupsQuery =
    useQuery({
      queryKey:
        groupKeys.list,

      queryFn:
        listGroups,

      staleTime:
        30_000,
    });

  const createMutation =
    useMutation({
      mutationFn: ({
        name,
        description,
      }: {
        name: string;
        description: string;
      }) =>
        createGroup(
          name,
          description
        ),

      onSuccess: (
        created
      ) => {
        queryClient.setQueryData(
          groupKeys.list,

          (
            current: any
          ) => {
            const groups =
              Array.isArray(
                current
              )
                ? current
                : [];

            if (
              groups.some(
                (group) =>
                  group._id ===
                  created._id
              )
            ) {
              return groups;
            }

            return [
              created,
              ...groups,
            ];
          }
        );
      },
    });

  const deleteMutation =
    useMutation({
      mutationFn:
        deleteGroup,

      onSuccess: (
        result
      ) => {
        queryClient.setQueryData(
          groupKeys.list,

          (
            current: any
          ) =>
            Array.isArray(
              current
            )
              ? current.filter(
                  (group) =>
                    group._id !==
                    result.groupId
                )
              : []
        );
      },
    });

  const leaveMutation =
    useMutation({
      mutationFn:
        leaveGroup,

      onSuccess: (
        _result,
        groupId
      ) => {
        queryClient.setQueryData(
          groupKeys.list,

          (
            current: any
          ) =>
            Array.isArray(
              current
            )
              ? current.filter(
                  (group) =>
                    group._id !==
                    groupId
                )
              : []
        );
      },
    });

  return {
    groups:
      groupsQuery.data ??
      [],

    isLoading:
      groupsQuery.isLoading,

    isError:
      groupsQuery.isError,

    error:
      groupsQuery.error,

    isRefreshing:
      groupsQuery.isRefetching,

    refresh: () => {
      void groupsQuery.refetch();
    },

    createGroup:
      createMutation
        .mutateAsync,

    creating:
      createMutation
        .isPending,

    removeGroup:
      deleteMutation
        .mutateAsync,

    deleting:
      deleteMutation
        .isPending,

    exitGroup:
      leaveMutation
        .mutateAsync,

    leaving:
      leaveMutation
        .isPending,
  };
}
