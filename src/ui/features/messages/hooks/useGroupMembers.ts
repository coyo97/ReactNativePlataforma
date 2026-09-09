import {
  useMemo,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  addUserToGroup,
  deleteGroup,
  grantGroupAdmin,
  leaveGroup,
  listGroupMembers,
  listGroups,
  removeUserFromGroup,
  revokeGroupAdmin,
} from "../../../../async/services/groupService";

import {
  fetchFriends,
} from "../../../../async/services/friendService";

import {
  getGroupCreatorId,
  getGroupUserId,
  isGroupAdmin,
} from "../../../../types/group";

import {
  groupKeys,
} from "../groupQueryKeys";

export function useGroupMembers(
  groupId: string,
  currentUserId: string
) {
  const queryClient =
    useQueryClient();

  const groupsQuery =
    useQuery({
      queryKey:
        groupKeys.list,

      queryFn:
        listGroups,

      enabled:
        Boolean(groupId),
    });

  const membersQuery =
    useQuery({
      queryKey:
        groupKeys.members(
          groupId
        ),

      queryFn: () =>
        listGroupMembers(
          groupId
        ),

      enabled:
        Boolean(groupId),
    });

  const friendsQuery =
    useQuery({
      queryKey: [
        "friends",
        "group-candidates",
        groupId,
      ],

      queryFn:
        fetchFriends,

      enabled:
        Boolean(groupId),
    });

  const selectedGroup =
    useMemo(
      () =>
        (
          groupsQuery.data ??
          []
        ).find(
          (group) =>
            group._id ===
            groupId
        ) ?? null,

      [
        groupsQuery.data,
        groupId,
      ]
    );

  const isCreator =
    getGroupCreatorId(
      selectedGroup
    ) === currentUserId;

  const isAdmin =
    isGroupAdmin(
      selectedGroup,
      currentUserId
    );

  const canManageMembers =
    isCreator || isAdmin;

  const canManageAdmins =
    isCreator;

  const memberIds =
    useMemo(
      () =>
        new Set(
          (
            membersQuery.data ??
            []
          ).map(
            (member) =>
              member._id
          )
        ),

      [
        membersQuery.data,
      ]
    );

  const availableFriends =
    useMemo(
      () =>
        (
          friendsQuery.data ??
          []
        ).filter(
          (friend) =>
            !memberIds.has(
              friend._id
            )
        ),

      [
        friendsQuery.data,
        memberIds,
      ]
    );

  const refresh =
    async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey:
            groupKeys.list,
        }),

        queryClient.invalidateQueries({
          queryKey:
            groupKeys.members(
              groupId
            ),
        }),

        queryClient.invalidateQueries({
          queryKey: [
            "friends",
            "group-candidates",
            groupId,
          ],
        }),
      ]);
    };

  const addMutation =
    useMutation({
      mutationFn: (
        userId: string
      ) =>
        addUserToGroup(
          groupId,
          userId
        ),

      onSuccess:
        refresh,
    });

  const removeMutation =
    useMutation({
      mutationFn: (
        userId: string
      ) =>
        removeUserFromGroup(
          groupId,
          userId
        ),

      onSuccess:
        refresh,
    });

  const grantMutation =
    useMutation({
      mutationFn: (
        userId: string
      ) =>
        grantGroupAdmin(
          groupId,
          userId
        ),

      onSuccess:
        refresh,
    });

  const revokeMutation =
    useMutation({
      mutationFn: (
        userId: string
      ) =>
        revokeGroupAdmin(
          groupId,
          userId
        ),

      onSuccess:
        refresh,
    });

  const leaveMutation =
    useMutation({
      mutationFn: () =>
        leaveGroup(
          groupId
        ),

      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey:
            groupKeys.list,
        });
      },
    });

  const deleteMutation =
    useMutation({
      mutationFn: () =>
        deleteGroup(
          groupId
        ),

      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey:
            groupKeys.list,
        });
      },
    });

  const isMemberCreator = (
    memberId: string
  ): boolean =>
    getGroupCreatorId(
      selectedGroup
    ) === memberId;

  const isMemberAdmin = (
    memberId: string
  ): boolean =>
    (
      selectedGroup
        ?.admins ?? []
    ).some(
      (administrator) =>
        getGroupUserId(
          administrator
        ) === memberId
    );

  return {
    selectedGroup,

    members:
      membersQuery.data ??
      [],

    availableFriends,

    isCreator,
    isAdmin,

    canManageMembers,
    canManageAdmins,

    isMemberCreator,
    isMemberAdmin,

    isLoading:
      groupsQuery.isLoading ||
      membersQuery.isLoading ||
      friendsQuery.isLoading,

    isError:
      groupsQuery.isError ||
      membersQuery.isError,

    addMember:
      addMutation.mutateAsync,

    removeMember:
      removeMutation
        .mutateAsync,

    grantAdmin:
      grantMutation
        .mutateAsync,

    revokeAdmin:
      revokeMutation
        .mutateAsync,

    leave:
      leaveMutation
        .mutateAsync,

    removeGroup:
      deleteMutation
        .mutateAsync,

    busy:
      addMutation.isPending ||
      removeMutation.isPending ||
      grantMutation.isPending ||
      revokeMutation.isPending ||
      leaveMutation.isPending ||
      deleteMutation.isPending,

    refresh,
  };
}
