import {
  del,
  get,
  post,
  put,
  postMultipartWithProgress,
} from "../api";

import getEnvVariables from "../../config/configEnvs";
import * as R from "../routes/derechoGameRoutes";

import type {
  AnswerDerechoGameQuestionPayload,
  CreateDerechoGameQuestionPayload,
  CreateDerechoGameRoomPayload,
  DerechoGameAnswerResponse,
  DerechoGameImportResponse,
  DerechoGameQuestion,
  DerechoGameRoom,
  JoinDerechoGameRoomPayload,
  ListDerechoGameRoomsPayload,
  StartDerechoGameRoomPayload,
  UpdateDerechoGameQuestionPayload,
} from "../../types/derechoGame";

const { HOST, SERVICE } = getEnvVariables();

const url = (path: string): string =>
  `${HOST}${SERVICE}${path}`;

/* =========================================================
   PREGUNTAS
========================================================= */

export const listDerechoGameQuestions = async (payload?: {
  subjectId?: string;
  topicId?: string;
  category?: string;
  difficulty?: string;
  isActive?: boolean;
}): Promise<DerechoGameQuestion[]> => {
  const query: Record<string, string> = {};

  if (payload?.subjectId) {
    query.subjectId = payload.subjectId;
  }

  if (payload?.topicId) {
    query.topicId = payload.topicId;
  }

  if (payload?.category) {
    query.category = payload.category;
  }

  if (payload?.difficulty) {
    query.difficulty = payload.difficulty;
  }

  if (payload?.isActive !== undefined) {
    query.isActive = String(payload.isActive);
  }

  const response = await get<{
    questions: DerechoGameQuestion[];
  }>(
    url(R.DERECHO_GAME_QUESTIONS),
    query
  );

  return response.questions ?? [];
};

export const createDerechoGameQuestion = async (
  payload: CreateDerechoGameQuestionPayload
): Promise<DerechoGameQuestion> => {
  const response = await post<{
    question: DerechoGameQuestion;
  }>(
    url(R.DERECHO_GAME_QUESTIONS),
    payload
  );

  return response.question;
};

export const updateDerechoGameQuestion = async (
  questionId: string,
  payload: UpdateDerechoGameQuestionPayload
): Promise<DerechoGameQuestion> => {
  const response = await put<{
    question: DerechoGameQuestion;
  }>(
    url(R.DERECHO_GAME_QUESTION(questionId)),
    payload
  );

  return response.question;
};

export const deleteDerechoGameQuestion = async (
  questionId: string
): Promise<{
  message: string;
  question: DerechoGameQuestion;
}> => {
  return del<{
    message: string;
    question: DerechoGameQuestion;
  }>(
    url(R.DERECHO_GAME_QUESTION(questionId))
  );
};

/* =========================================================
   IMPORTAR TXT
========================================================= */

export const importDerechoGameTxt = async (
  formData: FormData,
  onProgress?: (percentage: number) => void
): Promise<DerechoGameImportResponse> => {
  return postMultipartWithProgress<DerechoGameImportResponse>(
    url(R.DERECHO_GAME_IMPORT_TXT),
    formData,
    onProgress
  );
};


/* =========================================================
   SALAS
========================================================= */

export const createDerechoGameRoom = async (
  payload: CreateDerechoGameRoomPayload
): Promise<DerechoGameRoom> => {
  const response = await post<{
    room: DerechoGameRoom;
  }>(
    url(R.DERECHO_GAME_ROOMS),
    payload
  );

  return response.room;
};

export const listDerechoGameRooms = async (
  payload: ListDerechoGameRoomsPayload = {}
): Promise<DerechoGameRoom[]> => {
  const query: Record<string, string> = {};

  if (payload.scope) {
    query.scope = payload.scope;
  }

  if (payload.subjectId) {
    query.subjectId = payload.subjectId;
  }

  if (payload.topicId) {
    query.topicId = payload.topicId;
  }

  if (payload.importBatchId) {
    query.importBatchId =
      payload.importBatchId;
  }

  const response = await get<{
    rooms: DerechoGameRoom[];
  }>(
    url(R.DERECHO_GAME_ROOMS),
    query
  );

  return response.rooms ?? [];
};

export const getDerechoGameRoom = async (
  roomId: string
): Promise<DerechoGameRoom> => {
  const response = await get<{
    room: DerechoGameRoom;
  }>(
    url(R.DERECHO_GAME_ROOM(roomId)),
    {}
  );

  return response.room;
};

export const joinDerechoGameRoom = async (
  roomId: string,
  payload: JoinDerechoGameRoomPayload = {}
): Promise<DerechoGameRoom> => {
  const response = await post<{
    room: DerechoGameRoom;
  }>(
    url(R.DERECHO_GAME_ROOM_JOIN(roomId)),
    payload
  );

  return response.room;
};

export const startDerechoGameRoom = async (
  roomId: string,
  payload: StartDerechoGameRoomPayload = {}
): Promise<DerechoGameRoom> => {
  const response = await post<{
    room: DerechoGameRoom;
  }>(
    url(R.DERECHO_GAME_ROOM_START(roomId)),
    payload
  );

  return response.room;
};

export const answerDerechoGameQuestion = async (
  roomId: string,
  payload: AnswerDerechoGameQuestionPayload
): Promise<DerechoGameAnswerResponse> => {
  return post<DerechoGameAnswerResponse>(
    url(R.DERECHO_GAME_ROOM_ANSWER(roomId)),
    payload
  );
};
