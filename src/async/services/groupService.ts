import {
  del,
  get,
  post,
} from "../api";

import getEnvVariables from "../../config/configEnvs";

import * as R from "../routes/groupRoutes";

import type {
  Group,
  GroupMember,
} from "../../types/group";

const {
  HOST,
  SERVICE,
} = getEnvVariables();

const url = (
  path: string
): string =>
  `${HOST}${SERVICE}${path}`;

export async function listGroups(): Promise<
  Group[]
> {
  const response =
    await get<{
      groups?: Group[];
    }>(
      url(R.GROUPS),
      {}
    );

  return response.groups ?? [];
}

export async function listGroupMembers(
  groupId: string
): Promise<GroupMember[]> {
  const response =
    await get<{
      members?: GroupMember[];
    }>(
      url(
        R.GROUP_MEMBERS(
          groupId
        )
      ),
      {}
    );

  return response.members ?? [];
}

export async function createGroup(
  name: string,
  description: string
): Promise<Group> {
  const response =
    await post<{
      group: Group;
    }>(
      url(
        R.CREATE_GROUP
      ),
      {
        name:
          name.trim(),

        description:
          description.trim(),
      }
    );

  return response.group;
}

export async function joinGroup(
  groupId: string
): Promise<Group> {
  const response =
    await post<{
      group: Group;
    }>(
      url(
        R.JOIN_GROUP(
          groupId
        )
      ),
      {}
    );

  return response.group;
}

export async function addUserToGroup(
  groupId: string,
  userId: string
): Promise<Group> {
  const response =
    await post<{
      group: Group;
    }>(
      url(
        R.ADD_USER_TO_GROUP(
          groupId
        )
      ),
      {
        userToAddId:
          userId,
      }
    );

  return response.group;
}

export async function removeUserFromGroup(
  groupId: string,
  userId: string
): Promise<Group> {
  const response =
    await post<{
      group: Group;
    }>(
      url(
        R.REMOVE_USER_FROM_GROUP(
          groupId
        )
      ),
      {
        userToRemoveId:
          userId,
      }
    );

  return response.group;
}

export async function leaveGroup(
  groupId: string
): Promise<Group> {
  const response =
    await post<{
      group: Group;
    }>(
      url(
        R.LEAVE_GROUP(
          groupId
        )
      ),
      {}
    );

  return response.group;
}

export async function deleteGroup(
  groupId: string
): Promise<{
  message: string;
  groupId: string;
}> {
  return del<{
    message: string;
    groupId: string;
  }>(
    url(
      R.DELETE_GROUP(
        groupId
      )
    )
  );
}

export async function grantGroupAdmin(
  groupId: string,
  userId: string
): Promise<{
  group: Group;
  message: string;
}> {
  return post<{
    group: Group;
    message: string;
  }>(
    url(
      R.GRANT_GROUP_ADMIN(
        groupId
      )
    ),
    {
      targetUserId:
        userId,
    }
  );
}

export async function revokeGroupAdmin(
  groupId: string,
  userId: string
): Promise<{
  group: Group;
  message: string;
}> {
  return post<{
    group: Group;
    message: string;
  }>(
    url(
      R.REVOKE_GROUP_ADMIN(
        groupId
      )
    ),
    {
      targetUserId:
        userId,
    }
  );
}
