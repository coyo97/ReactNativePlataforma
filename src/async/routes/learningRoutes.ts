// src/async/routes/learningRoutes.ts
const BASE = '/learning';

export const PLANS = `${BASE}/plans`;
export const PLAN = (id: string) => `${BASE}/plans/${id}`;

export const SUBJECTS = `${BASE}/subjects`;
export const SUBJECT = (id: string) => `${BASE}/subjects/${id}`;

export const TOPICS = `${BASE}/topics`;
export const TOPIC = (id: string) => `${BASE}/topics/${id}`;

export const DOCUMENTS = `${BASE}/documents`;
export const DOCUMENT = (id: string) => `${BASE}/documents/${id}`;
export const DOCUMENT_TRANSCRIBE = (id: string) =>
  `${BASE}/documents/${id}/transcribe`;

export const DOCUMENTS_UPLOAD = `${BASE}/documents/upload`;
export const DOCUMENTS_UPLOAD_VIDEO = `${BASE}/documents/upload-video`;
export const DOCUMENTS_UPLOAD_AUDIO = `${BASE}/documents/upload-audio`;
export const DOCUMENTS_UPLOAD_IMAGE_OCR = `${BASE}/documents/upload-image-ocr`;
export const DOCUMENT_INDEX = (id: string) => `${BASE}/documents/${id}/index`;

export const CHAT = `${BASE}/chat`;

export const QUIZZES = `${BASE}/quizzes`;
export const QUIZZES_GENERATE = `${BASE}/quizzes/generate`;

export const REVIEW_TODAY = `${BASE}/review/today`;
export const REVIEW_GRADE = (quizId: string) => `${BASE}/review/${quizId}/grade`;

export default {
	PLAN,
	PLANS,
	SUBJECTS,
	SUBJECT,
	TOPICS,
	TOPIC,
	DOCUMENTS,
	DOCUMENT,
	DOCUMENTS_UPLOAD,
	DOCUMENTS_UPLOAD_VIDEO,
	DOCUMENTS_UPLOAD_AUDIO,
	DOCUMENTS_UPLOAD_IMAGE_OCR,
	DOCUMENT_TRANSCRIBE,
	DOCUMENT_INDEX,
	CHAT,
	QUIZZES,
	QUIZZES_GENERATE,
	REVIEW_TODAY,
	REVIEW_GRADE,
};
