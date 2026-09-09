// src/utils/socket/events.ts

export const EVENTS = {
  /*
   * Publicaciones / comentarios.
   */
  COMMENT_NEW:
    "comment:new",

  COMMENT_UPDATE:
    "comment:update",

  COMMENT_REMOVE:
    "comment:delete",

  /*
   * Feed de streams.
   */
  STREAM_CREATED:
    "stream-created",

  STREAM_ENDED:
    "stream-ended",

  STREAM_LIKE:
    "stream-like",

  VIEWER_COUNT:
    "viewer-count",

  /*
   * Stream / WebRTC base.
   */
  JOIN_STREAM:
    "join-stream",

  LEAVE_STREAM:
    "leave-stream",

  END_STREAM:
    "end-stream",

  OFFER:
    "offer",

  ANSWER:
    "answer",

  ICE_CANDIDATE:
    "ice-candidate",

  UPDATE_VIEWERS:
    "update-viewers",

  /*
   * Controles.
   */
  TOGGLE_CAMERA:
    "toggle-camera",

  TOGGLE_MIC:
    "toggle-mic",

  KICK_VIEWER:
    "kick-viewer",

  /*
   * Screen share.
   */
  START_SCREEN_SHARE:
    "start-screen-share",
} as const;

export type SocketEvent =
  typeof EVENTS[
    keyof typeof EVENTS
  ];
