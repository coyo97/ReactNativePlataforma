const BASE = "/groups";

export const GROUPS =
  BASE;

export const CREATE_GROUP =
  `${BASE}/create`;

export const GROUP_BY_ID = (
  groupId: string
): string =>
  `${BASE}/${groupId}`;

export const GROUP_MEMBERS = (
  groupId: string
): string =>
  `${BASE}/${groupId}/members`;

export const ADD_USER_TO_GROUP = (
  groupId: string
): string =>
  `${BASE}/${groupId}/addUser`;

export const REMOVE_USER_FROM_GROUP = (
  groupId: string
): string =>
  `${BASE}/${groupId}/removeUser`;

export const LEAVE_GROUP = (
  groupId: string
): string =>
  `${BASE}/${groupId}/leave`;

export const JOIN_GROUP = (
  groupId: string
): string =>
  `${BASE}/${groupId}/join`;

export const DELETE_GROUP = (
  groupId: string
): string =>
  `${BASE}/${groupId}`;

export const GRANT_GROUP_ADMIN = (
  groupId: string
): string =>
  `${BASE}/${groupId}/admins/grant`;

export const REVOKE_GROUP_ADMIN = (
  groupId: string
): string =>
  `${BASE}/${groupId}/admins/revoke`;
