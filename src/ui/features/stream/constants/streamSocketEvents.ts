export const STREAM_SOCKET_EVENTS = {
  JOIN:
    "join-stream",

  LEAVE:
    "leave-stream",

  END:
    "end-stream",

  OFFER:
    "offer",

  ANSWER:
    "answer",

  ICE:
    "ice-candidate",

  REQUEST_OFFER:
    "request-offer",

  OWNER:
    "stream-owner",

  CURRENT_STATE:
    "current-stream-state",

  UPDATE_VIEWERS:
    "update-viewers",

  STREAM_ENDED:
    "stream-ended",

  STREAM_ERROR:
    "stream-error",

  KICKED:
    "kicked",

  TOGGLE_CAMERA:
    "toggle-camera",

  TOGGLE_MIC:
    "toggle-mic",

  CHAT_MESSAGE:
    "stream-chat-message",
} as const;
