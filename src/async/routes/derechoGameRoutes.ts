const BASE = "/derecho-game";

/* ---------- PREGUNTAS ---------- */

export const DERECHO_GAME_QUESTIONS = `${BASE}/questions`;

export const DERECHO_GAME_QUESTION = (questionId: string) =>
  `${BASE}/questions/${questionId}`;

/* ---------- SALAS ---------- */

export const DERECHO_GAME_ROOMS = `${BASE}/rooms`;

export const DERECHO_GAME_ROOM = (roomId: string) =>
  `${BASE}/rooms/${roomId}`;

export const DERECHO_GAME_ROOM_JOIN = (roomId: string) =>
  `${BASE}/rooms/${roomId}/join`;

export const DERECHO_GAME_ROOM_START = (roomId: string) =>
  `${BASE}/rooms/${roomId}/start`;

export const DERECHO_GAME_ROOM_ANSWER = (roomId: string) =>
  `${BASE}/rooms/${roomId}/answer`;

/* ---------- IMPORTACIÓN ---------- */

export const DERECHO_GAME_IMPORT_TXT =
  `${BASE}/imports/txt`;

export default {
  DERECHO_GAME_QUESTIONS,
  DERECHO_GAME_QUESTION,

  DERECHO_GAME_ROOMS,
  DERECHO_GAME_ROOM,
  DERECHO_GAME_ROOM_JOIN,
  DERECHO_GAME_ROOM_START,
  DERECHO_GAME_ROOM_ANSWER,

  DERECHO_GAME_IMPORT_TXT,
};
