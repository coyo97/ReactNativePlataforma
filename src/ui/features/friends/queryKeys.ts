export const friendKeys = {
  all: [
    "friends",
  ] as const,

  requests: [
    "friends",
    "requests",
  ] as const,

  list: [
    "friends",
    "list",
  ] as const,

  blocked: [
    "friends",
    "blocked",
  ] as const,

  search: (
    query: string
  ) =>
    [
      "friends",
      "search",
      query,
    ] as const,
};
