export const messageKeys = {
  all: [
    "messages",
  ] as const,

  conversations: [
    "messages",
    "conversations",
  ] as const,

  privateChat: (
    peerId: string
  ) =>
    [
      "messages",
      "private",
      peerId,
    ] as const,

  search: (
    peerId: string,
    query: string
  ) =>
    [
      "messages",
      "search",
      peerId,
      query,
    ] as const,
};
