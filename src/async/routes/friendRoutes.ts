const BASE =
  "/users";

export const FRIEND_REQUESTS =
  `${BASE}/friend-requests`;

export const FRIEND_REQUEST_ACCEPT = (
  userId: string
): string =>
  `${BASE}/${userId}/accept-friend-request`;

export const FRIEND_REQUEST_REJECT = (
  userId: string
): string =>
  `${BASE}/${userId}/reject-friend-request`;

export const FRIEND_REQUEST_CANCEL = (
  userId: string
): string =>
  `${BASE}/${userId}/cancel-friend-request`;

export const SEND_FRIEND_REQUEST = (
  userId: string
): string =>
  `${BASE}/${userId}/send-friend-request`;

export const USERS_SEARCH =
  `${BASE}/search`;

export const FRIENDS_LIST =
  `${BASE}/friends`;

export const FRIEND_REMOVE = (
  userId: string
): string =>
  `${BASE}/${userId}/remove-friend`;

export const USER_BLOCK = (
  userId: string
): string =>
  `${BASE}/${userId}/block`;

export const BLOCKED_USERS_LIST =
  `${BASE}/blocked-users`;

export const USER_UNBLOCK = (
  userId: string
): string =>
  `${BASE}/${userId}/unblock`;
