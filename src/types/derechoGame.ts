export type DerechoGameQuestionType =
  | "multiple"
  | "true_false"
  | "short";

export type DerechoGameDifficulty =
  | "easy"
  | "medium"
  | "hard"
  | string;

export type DerechoGameRoomStatus =
  | "waiting"
  | "playing"
  | "finished";

export type DerechoGameRoomVisibility =
  | "public"
  | "private";

export type DerechoGameRoomScope =
  | "my"
  | "available";

export type DerechoGameUser = {
  _id: string;
  username?: string;
  email?: string;
};

export type DerechoGameUserRef =
  | string
  | DerechoGameUser;

export type DerechoGameQuestion = {
  _id: string;

  user?: DerechoGameUserRef;

  subjectId?: string;
  topicId?: string;

  importBatchId?: string;
  sourceIndex?: number;
  sourceTitle?: string;

  question: string;
  type: DerechoGameQuestionType;

  options?: string[];

  correctOptionIndex?: number;
  correctAnswer?: string;
  explanation?: string;

  category?: string;
  difficulty?: DerechoGameDifficulty;
  points?: number;

  isActive?: boolean;
  isPublic?: boolean;

  created_at?: string;
  updated_at?: string;
};

export type DerechoGamePlayer = {
  user: DerechoGameUserRef;

  score: number;
  streak: number;
  bestStreak: number;

  correct: number;
  wrong: number;

  joinedAt?: string;
};

export type DerechoGameRoom = {
  _id: string;

  name: string;

  createdBy: DerechoGameUserRef;

  subjectId?: string;
  topicId?: string;
  importBatchId?: string;

  status: DerechoGameRoomStatus;

  /**
   * Puede ser opcional para conservar compatibilidad
   * con salas creadas antes de la actualización.
   */
  visibility?: DerechoGameRoomVisibility;

  /**
   * Solamente existe en salas privadas.
   */
  joinCode?: string;

  players: DerechoGamePlayer[];

  maxPlayers: number;

  /**
   * Cantidad de vueltas por jugador.
   *
   * Ejemplo:
   * 4 jugadores × 5 vueltas = 20 turnos.
   */
  maxRounds: number;

  questionIds?: string[];
  usedQuestionIds?: string[];

  currentQuestion?: DerechoGameQuestion | string;
  currentTurnUser?: DerechoGameUserRef;

  turnIndex?: number;

  /**
   * Actualmente representa el número del turno actual.
   */
  round?: number;

  winnerUsers?: DerechoGameUserRef[];

  created_at?: string;
  updated_at?: string;
};

export type DerechoGameAnswer = {
  _id: string;

  room: string;
  question: string;
  user: DerechoGameUserRef;

  selectedOptionIndex?: number;
  answerText?: string;

  isCorrect: boolean;
  pointsAwarded: number;
  streakAfter: number;

  created_at?: string;
  updated_at?: string;
};

export type DerechoGameAnswerResult = {
  isCorrect: boolean;
  pointsAwarded: number;

  correctOptionIndex?: number;
  correctAnswer?: string;
  explanation?: string;
};

export type DerechoGameAnswerResponse = {
  result: DerechoGameAnswerResult;
  answer: DerechoGameAnswer;
  room: DerechoGameRoom;
};

export type DerechoGameImportStatus =
  | "draft"
  | "processing"
  | "imported"
  | "failed";

export type DerechoGameImport = {
  _id: string;

  title: string;
  sourceType: "txt";

  fileUrl?: string;
  originalName?: string;

  totalQuestions: number;
  importedQuestions: number;

  status: DerechoGameImportStatus;
  isPublic: boolean;
};

export type DerechoGameImportResponse = {
  message: string;
  import: DerechoGameImport;
  preview: DerechoGameQuestion[];
};

export type CreateDerechoGameQuestionPayload = {
  subjectId: string;
  topicId?: string;

  sourceTitle?: string;

  question: string;
  type: DerechoGameQuestionType;

  options?: string[];
  correctOptionIndex?: number;
  correctAnswer?: string;

  explanation?: string;
  category?: string;
  difficulty?: DerechoGameDifficulty;
  points?: number;
};

export type UpdateDerechoGameQuestionPayload =
  Partial<CreateDerechoGameQuestionPayload> & {
    isActive?: boolean;
    isPublic?: boolean;
  };

export type CreateDerechoGameRoomPayload = {
  name: string;

  subjectId?: string;
  topicId?: string;
  importBatchId?: string;

  maxPlayers?: number;

  /**
   * Vueltas por jugador.
   */
  maxRounds?: number;

  visibility?: DerechoGameRoomVisibility;
};

export type ListDerechoGameRoomsPayload = {
  scope?: DerechoGameRoomScope;

  subjectId?: string;
  topicId?: string;
  importBatchId?: string;
};

export type JoinDerechoGameRoomPayload = {
  joinCode?: string;
};

export type StartDerechoGameRoomPayload = {
  questionIds?: string[];
  category?: string;
  difficulty?: string;
};

export type AnswerDerechoGameQuestionPayload = {
  selectedOptionIndex?: number;
  answerText?: string;
};

export const getDerechoGameUserId = (
  value?: DerechoGameUserRef | null
): string => {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  return value._id;
};

export const getDerechoGameUsername = (
  value?: DerechoGameUserRef | null
): string => {
  if (!value) {
    return "Usuario";
  }

  if (typeof value === "string") {
    return value;
  }

  return (
    value.username ||
    value.email ||
    "Usuario"
  );
};
