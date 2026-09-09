import {
  del,
  get,
  post,
} from "../api";

import getEnvVariables from "../../config/configEnvs";

import * as R from "../routes/friendRoutes";

import type {
  FriendUser,
} from "../../types/friend";

const {
  HOST,
  SERVICE,
} = getEnvVariables();

const url = (
  path: string
): string =>
  `${HOST}${SERVICE}${path}`;

type FriendRequestsResponse = {
  friendRequests?: FriendUser[];
};

type FriendsResponse = {
  friends?: FriendUser[];
};

type BlockedUsersResponse = {
  blockedUsers?: FriendUser[];
};

type SearchUsersResponse = {
  users?: FriendUser[];
};

export async function fetchFriendRequests(): Promise<
  FriendUser[]
> {
  const response =
    await get<FriendRequestsResponse>(
      url(R.FRIEND_REQUESTS)
    );

  return (
    response.friendRequests ??
    []
  );
}

export async function acceptFriendRequest(
  userId: string
): Promise<void> {
  await post<void>(
    url(
      R.FRIEND_REQUEST_ACCEPT(
        userId
      )
    ),
    {}
  );
}

export async function rejectFriendRequest(
  userId: string
): Promise<void> {
  await post<void>(
    url(
      R.FRIEND_REQUEST_REJECT(
        userId
      )
    ),
    {}
  );
}

export async function cancelFriendRequest(
  userId: string
): Promise<void> {
  await post<void>(
    url(
      R.FRIEND_REQUEST_CANCEL(
        userId
      )
    ),
    {}
  );
}

export async function sendFriendRequest(
  userId: string
): Promise<void> {
  await post<void>(
    url(
      R.SEND_FRIEND_REQUEST(
        userId
      )
    ),
    {}
  );
}

export async function searchUsers(
  query: string
): Promise<FriendUser[]> {
  const normalizedQuery =
    query.trim();

  if (!normalizedQuery) {
    return [];
  }

  const response =
    await get<SearchUsersResponse>(
      url(R.USERS_SEARCH),
      {
        q: normalizedQuery,
      }
    );

  return response.users ?? [];
}

export async function fetchFriends(): Promise<
  FriendUser[]
> {
  const response =
    await get<FriendsResponse>(
      url(R.FRIENDS_LIST)
    );

  return response.friends ?? [];
}

export async function removeFriend(
  userId: string
): Promise<void> {
  await del<void>(
    url(
      R.FRIEND_REMOVE(
        userId
      )
    )
  );
}

export async function blockUser(
  userId: string
): Promise<void> {
  await post<void>(
    url(
      R.USER_BLOCK(
        userId
      )
    ),
    {}
  );
}

export async function fetchBlockedUsers(): Promise<
  FriendUser[]
> {
  const response =
    await get<BlockedUsersResponse>(
      url(
        R.BLOCKED_USERS_LIST
      )
    );

  return (
    response.blockedUsers ??
    []
  );
}

export async function unblockUser(
  userId: string
): Promise<void> {
  await post<void>(
    url(
      R.USER_UNBLOCK(
        userId
      )
    ),
    {}
  );
}
