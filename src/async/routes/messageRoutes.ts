const BASE =
  "/messages";

export const MESSAGE_CONVERSATIONS =
  `${BASE}/conversations`;

export const MESSAGE_UNREAD =
  `${BASE}/unread`;

export const MESSAGE_MARK_READ =
  `${BASE}/mark-as-read`;

export const MESSAGE_SEND_FILE =
  `${BASE}/send-with-file`;

export const MESSAGE_SEARCH =
  `${BASE}/search`;

export const MESSAGE_BY_ID = (
  messageId: string
): string =>
  `${BASE}/${messageId}`;

export const PRIVATE_MESSAGES = (
  userId: string
): string =>
  `${BASE}/user/${userId}`;

export const GROUP_MESSAGES = (
  groupId: string
): string =>
  `${BASE}/group/${groupId}`;
