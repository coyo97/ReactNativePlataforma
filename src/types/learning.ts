export type LearningPlanMode = "annual" | "semester";

export type LearningPlan = {
  _id: string;
  user: string;
  career: string;
  mode: LearningPlanMode;
  level: number;
  year?: number;
  label: string;

  // Backend
  created_at?: string;
  updated_at?: string;

  // Opcional por si alguna parte vieja de la app usa camelCase
  createdAt?: string;
  updatedAt?: string;
};

export type LearningSubject = {
  _id: string;
  user?: string;

  title: string;
  career?: string;

  // Nuevo:
  // Puede venir como string si NO haces populate,
  // o como objeto LearningPlan si haces populate("planId")
  planId?: string | LearningPlan;

  jurisdiction?: string;

  // Backend
  created_at?: string;
  updated_at?: string;

  // Opcional por compatibilidad con UI vieja
  createdAt?: string;
  updatedAt?: string;
};

export type LearningTopic = {
  _id: string;
  user?: string;
  subjectId: string;
  title: string;

  created_at?: string;
  updated_at?: string;

  createdAt?: string;
  updatedAt?: string;
};

export type LearningDocumentStatus =
  | "draft"
  | "indexed"
  | "processing"
  | "failed";

export type LearningSourceType =
  | "note"
  | "pdf"
  | "docx"
  | "txt"
  | "video"
  | "link"
  | "book"
  | "audio"
  | "image";

export type LearningDocument = {
  _id: string;
  user?: string;

  subjectId?: string;
  topicId?: string;

  title?: string;
  content?: string;

  // Backend usa sourceType
  sourceType?: LearningSourceType;

  // Lo puedes dejar por compatibilidad si alguna pantalla usa type
  type?: string;

  status?: LearningDocumentStatus;

  mimeType?: string;
  language?: string;
  fileUrl?: string;
  originalName?: string;

  created_at?: string;
  updated_at?: string;

  createdAt?: string;
  updatedAt?: string;
};

export type ChatCitation = {
  n: number;
  chunkId?: string;
  documentId: string;
  chunkIdx: number;
  title?: string;
  excerpt: string;
  score?: number;
};

export type LearningChatResponse = {
  answer: string;
  citations: ChatCitation[];
};

export type QuizItem = {
  _id: string;
  user?: string;

  subjectId?: string;
  topicId?: string;

  question: string;
  type: "multiple_choice" | "true_false" | "short_answer";

  options?: string[];
  correctAnswer: string;
  explanation?: string;

  sourceChunkIds?: string[];

  created_at?: string;
  updated_at?: string;

  createdAt?: string;
  updatedAt?: string;
};

export type ReviewItem = {
  _id: string;
  user?: string;

  dueDate: string;
  quizItemId: QuizItem;

  subjectId?: string;
  topicId?: string;

  repetition?: number;
  intervalDays?: number;
  easeFactor?: number;
  lastReviewedAt?: string;

  created_at?: string;
  updated_at?: string;

  createdAt?: string;
  updatedAt?: string;
};

export type UploadDocumentResponse = {
  document: LearningDocument;
};

export type IndexDocumentResponse = {
  ok: boolean;
  chunks: number;
};

export type GenerateQuizzesResponse = {
  items: QuizItem[];
};
