import type {
  StreamSection,
} from "../../../types/stream";

export const streamKeys = {
  all: [
    "streams",
  ] as const,

  list: (
    section:
      StreamSection
  ) =>
    [
      "streams",
      "list",
      section,
    ] as const,

  detail: (
    streamId: string
  ) =>
    [
      "streams",
      "detail",
      streamId,
    ] as const,
};
