export type StreamVisibility =
  | "university"
  | "career"
  | "private";

export type StreamSection =
  | "live"
  | "scheduled"
  | "ended"
  | "mine";

export interface StreamUser {
  _id: string;
  username?: string;
  name?: string;
  fullName?: string;
}

export type StreamUserReference =
  | string
  | StreamUser;

export interface Stream {
  _id: string;

  title: string;
  description?: string;

  userId?: string;
  createdBy?: StreamUserReference;
  author?: StreamUserReference;

  streamKey?: string;

  active: boolean;
  isScreenSharing?: boolean;

  visibility:
    StreamVisibility;

  careerIds?: string[];
  accessCode?: string;

  thumbnailUrl?: string;

  viewerCount: number;

  scheduledAt?: string;
  endedAt?: string;

  recordingUrl?: string;

  tags?: string[];

  likes: string[];

  chatId?: string;

  createdAt: string;
  updatedAt: string;
}

export interface CreateStreamInput {
  title: string;
  description: string;

  visibility:
    StreamVisibility;

  careerIds?: string[];
  accessCode?: string;

  scheduledAt?: string;
}

export interface CreateStreamResult {
  stream: Stream;
  accessCode?: string;
}

export function getStreamUserId(
  value?:
    StreamUserReference | null
): string {
  if (!value) {
    return "";
  }

  if (
    typeof value ===
    "string"
  ) {
    return value;
  }

  return String(
    value._id ?? ""
  );
}

export function getStreamOwnerId(
  stream?: Stream | null
): string {
  if (!stream) {
    return "";
  }

  return (
    String(
      stream.userId ?? ""
    ) ||
    getStreamUserId(
      stream.createdBy
    ) ||
    getStreamUserId(
      stream.author
    )
  );
}

export function getStreamTeacherName(
  stream?: Stream | null
): string {
  if (!stream) {
    return "Docente";
  }

  const candidates = [
    stream.author,
    stream.createdBy,
  ];

  for (
    const candidate of
    candidates
  ) {
    if (
      !candidate ||
      typeof candidate ===
        "string"
    ) {
      continue;
    }

    return (
      candidate.fullName ||
      candidate.name ||
      candidate.username ||
      "Docente"
    );
  }

  return "Docente";
}

export function isScheduledStream(
  stream: Stream,
  now = Date.now()
): boolean {
  if (
    stream.active ||
    stream.endedAt ||
    !stream.scheduledAt
  ) {
    return false;
  }

  const scheduledAt =
    new Date(
      stream.scheduledAt
    ).getTime();

  return (
    Number.isFinite(
      scheduledAt
    ) &&
    scheduledAt > now
  );
}

export function isEndedStream(
  stream: Stream
): boolean {
  return Boolean(
    stream.endedAt ||
    (
      !stream.active &&
      stream.recordingUrl
    )
  );
}
