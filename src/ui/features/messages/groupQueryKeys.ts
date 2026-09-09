export const groupKeys = {
  all: [
    "groups",
  ] as const,

  list: [
    "groups",
    "list",
  ] as const,

  detail: (
    groupId: string
  ) =>
    [
      "groups",
      "detail",
      groupId,
    ] as const,

  members: (
    groupId: string
  ) =>
    [
      "groups",
      "members",
      groupId,
    ] as const,

  messages: (
    groupId: string
  ) =>
    [
      "messages",
      "group",
      groupId,
    ] as const,
};
