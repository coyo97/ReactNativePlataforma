import { get, post, postMultipartWithProgress, del, put } from "../api";
import getEnvVariables from "../../config/configEnvs";
import * as R from "../routes/learningRoutes";
import type {
	GenerateQuizzesResponse,
	IndexDocumentResponse,
	LearningChatResponse,
	LearningDocument,
	LearningPlan,
	LearningSubject,
	LearningTopic,
	QuizItem,
	ReviewItem,
	UploadDocumentResponse,
} from "../../types/learning";

const { HOST, SERVICE } = getEnvVariables();
const url = (path: string) => `${HOST}${SERVICE}${path}`;

/* ---------- PLANS ---------- */
export const listPlans = async (payload?: {
	career?: string;
}): Promise<LearningPlan[]> => {
	const res = await get<{ plans: LearningPlan[] }>(
		url(R.PLANS),
		payload ?? {}
	);

	return res.plans ?? [];
};

export const createPlan = async (payload: {
	career: string;
	mode: "annual" | "semester";
	level: number;
	year?: number;
}): Promise<LearningPlan> => {
	const res = await post<{ plan: LearningPlan }>(url(R.PLANS), payload);
	return res.plan;
};

export const deletePlan = async (
	planId: string
): Promise<{ message: string }> => {
	return del<{ message: string }>(url(R.PLAN(planId)));
};

/* ---------- SUBJECTS ---------- */
export const listSubjects = async (payload?: {
	career?: string;
	planId?: string;
	withoutPlan?: boolean;
}): Promise<LearningSubject[]> => {
	const query: Record<string, string> = {};

	if (payload?.career) {
		query.career = payload.career;
	}

	if (payload?.planId) {
		query.planId = payload.planId;
	}

	if (payload?.withoutPlan) {
		query.withoutPlan = "true";
	}

	const res = await get<{ subjects: LearningSubject[] }>(
		url(R.SUBJECTS),
		query
	);

	return res.subjects ?? [];
};

export const createSubject = async (payload: {
	title: string;
	career?: string;
	jurisdiction?: string;
}): Promise<LearningSubject> => {
	const res = await post<{ subject: LearningSubject }>(url(R.SUBJECTS), payload);
	return res.subject;
};

export const updateSubject = async (
	subjectId: string,
	payload: {
		title?: string;
		career?: string;
		planId?: string;
		jurisdiction?: string;
	}
): Promise<LearningSubject> => {
	const res = await put<{ subject: LearningSubject }>(
		url(R.SUBJECT(subjectId)),
		payload
	);

	return res.subject;
};

export const deleteSubject = async (
  subjectId: string,
  cascade = false
): Promise<{ ok: boolean }> => {
  const endpoint = cascade
    ? `${url(R.SUBJECT(subjectId))}?cascade=true`
    : url(R.SUBJECT(subjectId));

  return del<{ ok: boolean }>(endpoint);
};
/* ---------- TOPICS ---------- */
export const listTopics = async (
	subjectId?: string
): Promise<LearningTopic[]> => {
	const res = await get<{ topics: LearningTopic[] }>(
		url(R.TOPICS),
		subjectId ? { subjectId } : {}
	);
	return res.topics ?? [];
};

export const createTopic = async (payload: {
	subjectId: string;
	title: string;
}): Promise<LearningTopic> => {
	const res = await post<{ topic: LearningTopic }>(url(R.TOPICS), payload);
	return res.topic;
};
export const updateTopic = async (
	topicId: string,
	payload: { title: string }
): Promise<LearningTopic> => {
	const res = await put<{ topic: LearningTopic }>(url(R.TOPIC(topicId)), payload);
	return res.topic;
};

export const deleteTopic = async (
	topicId: string
): Promise<{ ok: boolean }> => {
	return del<{ ok: boolean }>(url(R.TOPIC(topicId)));
};
/* ---------- DOCUMENTS ---------- */
export const createTextDocument = async (payload: {
	subjectId: string;
	topicId?: string;
	title: string;
	content: string;
}): Promise<UploadDocumentResponse> => {
	return post<UploadDocumentResponse>(url(R.DOCUMENTS), payload);
};

export const listDocuments = async (payload?: {
	subjectId?: string;
	topicId?: string;
}): Promise<LearningDocument[]> => {
	const res = await get<{ documents: LearningDocument[] }>(
		url(R.DOCUMENTS),
		payload ?? {}
	);
	return res.documents ?? [];
};
export const getDocumentById = async (
	documentId: string
): Promise<LearningDocument> => {
	const res = await get<{ document: LearningDocument }>(url(R.DOCUMENT(documentId)), {});
	return res.document;
};

export const updateDocument = async (
	documentId: string,
	payload: { title?: string; content?: string }
): Promise<{ document: LearningDocument; message?: string }> => {
	return put<{ document: LearningDocument; message?: string }>(
		url(R.DOCUMENT(documentId)),
		payload
	);
};

export const deleteDocument = async (
	documentId: string
): Promise<{ ok: boolean }> => {
	return del<{ ok: boolean }>(url(R.DOCUMENT(documentId)));
};
export const indexDocument = async (documentId: string) => {
	return post<{ ok: boolean; chunks: number }>(
		url(R.DOCUMENT_INDEX(documentId)),
		{}
	);
};


/* ---------- UPLOADS SIN PROGRESO ---------- */
export const uploadDocument = async (
	formData: FormData
): Promise<UploadDocumentResponse> => {
	return post<UploadDocumentResponse>(url(R.DOCUMENTS_UPLOAD), formData, true);
};

export const uploadVideo = async (
	formData: FormData
): Promise<UploadDocumentResponse> => {
	return post<UploadDocumentResponse>(
		url(R.DOCUMENTS_UPLOAD_VIDEO),
		formData,
		true
	);
};

export const uploadAudio = async (
	formData: FormData
): Promise<UploadDocumentResponse> => {
	return post<UploadDocumentResponse>(
		url(R.DOCUMENTS_UPLOAD_AUDIO),
		formData,
		true
	);
};

export const uploadImageOcr = async (
	formData: FormData
): Promise<UploadDocumentResponse> => {
	return post<UploadDocumentResponse>(
		url(R.DOCUMENTS_UPLOAD_IMAGE_OCR),
		formData,
		true
	);
};

/* ---------- UPLOADS CON PROGRESO ---------- */
export const uploadDocumentWithProgress = (
	formData: FormData,
	onProgress?: (pct: number) => void
): Promise<UploadDocumentResponse> => {
	return postMultipartWithProgress<UploadDocumentResponse>(
		url(R.DOCUMENTS_UPLOAD),
		formData,
		onProgress
	);
};

export const uploadVideoWithProgress = (
	formData: FormData,
	onProgress?: (pct: number) => void
): Promise<UploadDocumentResponse> => {
	return postMultipartWithProgress<UploadDocumentResponse>(
		url(R.DOCUMENTS_UPLOAD_VIDEO),
		formData,
		onProgress
	);
};

export const uploadAudioWithProgress = (
	formData: FormData,
	onProgress?: (pct: number) => void
): Promise<UploadDocumentResponse> => {
	return postMultipartWithProgress<UploadDocumentResponse>(
		url(R.DOCUMENTS_UPLOAD_AUDIO),
		formData,
		onProgress
	);
};

export const uploadImageOcrWithProgress = (
	formData: FormData,
	onProgress?: (pct: number) => void
): Promise<UploadDocumentResponse> => {
	return postMultipartWithProgress<UploadDocumentResponse>(
		url(R.DOCUMENTS_UPLOAD_IMAGE_OCR),
		formData,
		onProgress
	);
};

/* ---------- HELPER INTELIGENTE POR MIME TYPE ---------- */
export const uploadByMimeTypeWithProgress = (
	formData: FormData,
	mimeType: string,
	onProgress?: (pct: number) => void
): Promise<UploadDocumentResponse> => {
	const normalized = (mimeType || "").toLowerCase();

	if (normalized.startsWith("video/")) {
		return uploadVideoWithProgress(formData, onProgress);
	}

	if (normalized.startsWith("audio/")) {
		return uploadAudioWithProgress(formData, onProgress);
	}

	if (normalized.startsWith("image/")) {
		return uploadImageOcrWithProgress(formData, onProgress);
	}

	return uploadDocumentWithProgress(formData, onProgress);
};

/* ---------- CHAT IA ---------- */
export const chatLearning = async (payload: {
	question: string;
	topicId?: string;
	limit?: number;
}): Promise<LearningChatResponse> => {
	return post<LearningChatResponse>(url(R.CHAT), payload);
};

/* ---------- QUIZZES ---------- */
export const generateQuizzes = async (payload: {
	topicId: string;
	questionCount?: number;
}): Promise<GenerateQuizzesResponse> => {
	return post<GenerateQuizzesResponse>(url(R.QUIZZES_GENERATE), payload);
};

export const listQuizzes = async (topicId?: string): Promise<QuizItem[]> => {
	const res = await get<{ items: QuizItem[] }>(
		url(R.QUIZZES),
		topicId ? { topicId } : {}
	);
	return res.items ?? [];
};

/* ---------- REVIEW ---------- */
export const getTodayReviews = async (
	topicId?: string
): Promise<ReviewItem[]> => {
	const res = await get<{ reviews: ReviewItem[] }>(
		url(R.REVIEW_TODAY),
		topicId ? { topicId } : {}
	);
	return res.reviews ?? [];
};

export const gradeReview = async (
	quizId: string,
	grade: "again" | "hard" | "good"
): Promise<{ ok?: boolean }> => {
	return post<{ ok?: boolean }>(url(R.REVIEW_GRADE(quizId)), { grade });
};
export const uploadAudioWithOptionsAndProgress = (
  formData: FormData,
  options?: {
    transcribe?: boolean;
    autoIndex?: boolean;
  },
  onProgress?: (pct: number) => void
): Promise<UploadDocumentResponse> => {
  const transcribe =
    options?.transcribe === undefined ? true : options.transcribe;
  const autoIndex = options?.autoIndex === true;

  const endpoint =
    `${url(R.DOCUMENTS_UPLOAD_AUDIO)}` +
    `?transcribe=${transcribe ? "true" : "false"}` +
    `&autoIndex=${autoIndex ? "true" : "false"}`;

  return postMultipartWithProgress<UploadDocumentResponse>(
    endpoint,
    formData,
    onProgress
  );
};

export const transcribeDocument = async (
  documentId: string,
  payload?: { language?: string }
): Promise<UploadDocumentResponse> => {
  return post<UploadDocumentResponse>(
    url(R.DOCUMENT_TRANSCRIBE(documentId)),
    payload ?? {}
  );
};
