const BASE =
  "/streams";

export const STREAMS =
  BASE;

export const STREAM = (
  streamId: string
): string =>
  `${BASE}/${streamId}`;

export const JOIN_STREAM = (
  streamId: string
): string =>
  `${BASE}/${streamId}/join`;

export const END_STREAM = (
  streamId: string
): string =>
  `${BASE}/${streamId}/end`;

export const LIKE_STREAM = (
  streamId: string
): string =>
  `${BASE}/${streamId}/like`;

export const UNLIKE_STREAM = (
  streamId: string
): string =>
  `${BASE}/${streamId}/unlike`;

export const VIEW_STREAM = (
  streamId: string
): string =>
  `${BASE}/${streamId}/view`;

export const SHARE_SCREEN = (
  streamId: string
): string =>
  `${BASE}/${streamId}/shareScreen`;
