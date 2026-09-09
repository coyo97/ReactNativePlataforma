import {
  useEffect,
  useMemo,
  useRef,
} from "react";

import type {
  InfiniteData,
} from "@tanstack/react-query";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  deleteMessage,
  emitPrivateMessage,
  fetchMessages,
  markMessageAsRead,
  MESSAGE_SOCKET_EVENTS,
  sendFileMessage,
} from "../../../../async/services/messageService";

import type {
  Message,
  MessagesPage,
  SelectedMessageFile,
} from "../../../../types/message";

import {
  getMessageReceiverId,
  getMessageSenderId,
} from "../../../../types/message";

import {
  useSocket,
} from "../../../providers/SocketProvider";

import {
  messageKeys,
} from "../queryKeys";

const PAGE_SIZE = 10;

function mergeMessagePages(
  pages: MessagesPage[]
): Message[] {
  const map =
    new Map<
      string,
      Message
    >();

  const orderedPages = [
    ...pages,
  ].reverse();

  for (
    const page of orderedPages
  ) {
    for (
      const message of
      page.messages
    ) {
      map.set(
        message._id,
        message
      );
    }
  }

  return Array.from(
    map.values()
  ).sort(
    (
      first,
      second
    ) =>
      new Date(
        first.createdAt
      ).getTime() -
      new Date(
        second.createdAt
      ).getTime()
  );
}

function updateMessagesCache(
  current:
    InfiniteData<
      MessagesPage,
      number
    > | undefined,

  updater: (
    messages: Message[]
  ) => Message[]
):
  | InfiniteData<
      MessagesPage,
      number
    >
  | undefined {
  if (!current) {
    return current;
  }

  const pages =
    [...current.pages];

  if (!pages.length) {
    return current;
  }

  pages[0] = {
    ...pages[0],

    messages: updater(
      pages[0].messages
    ),
  };

  return {
    ...current,
    pages,
  };
}

function messageMatchesPeer(
  message: Message,
  currentUserId: string,
  peerId: string
): boolean {
  if (
    message.isGroupMessage
  ) {
    return false;
  }

  const senderId =
    getMessageSenderId(
      message
    );

  const receiverId =
    getMessageReceiverId(
      message
    );

  return (
    (
      senderId ===
        currentUserId &&
      receiverId ===
        peerId
    ) ||
    (
      senderId ===
        peerId &&
      receiverId ===
        currentUserId
    )
  );
}

export function usePrivateMessages(
  peerId: string,
  currentUserId: string
) {
  const socket =
    useSocket();

  const queryClient =
    useQueryClient();

  const readIdsRef =
    useRef<Set<string>>(
      new Set()
    );

  const query =
    useInfiniteQuery({
      queryKey:
        messageKeys.privateChat(
          peerId
        ),

      enabled:
        Boolean(
          peerId &&
          currentUserId
        ),

      initialPageParam: 0,

      queryFn: ({
        pageParam,
      }) =>
        fetchMessages(
          peerId,
          false,
          Number(
            pageParam
          ),
          PAGE_SIZE
        ),

      getNextPageParam: (
        lastPage,
        allPages
      ) => {
        if (
          lastPage.messages
            .length <
          PAGE_SIZE
        ) {
          return undefined;
        }

        return (
          allPages.length *
          PAGE_SIZE
        );
      },

      staleTime: 10_000,
    });

  const messages =
    useMemo(
      () =>
        mergeMessagePages(
          query.data?.pages ??
            []
        ),

      [query.data?.pages]
    );

  useEffect(() => {
    if (
      !socket ||
      !peerId ||
      !currentUserId
    ) {
      return;
    }

    const onMessage = (
      message: Message
    ) => {
      if (
        !messageMatchesPeer(
          message,
          currentUserId,
          peerId
        )
      ) {
        return;
      }

      queryClient.setQueryData<
        InfiniteData<
          MessagesPage,
          number
        >
      >(
        messageKeys.privateChat(
          peerId
        ),

        (current) =>
          updateMessagesCache(
            current,

            (
              existingMessages
            ) => {
              if (
                existingMessages.some(
                  (existing) =>
                    existing._id ===
                    message._id
                )
              ) {
                return existingMessages;
              }

              return [
                ...existingMessages,
                {
                  ...message,

                  status:
                    message.status ??
                    "sent",
                },
              ];
            }
          )
      );
    };

    const onDelete = ({
      messageId,
    }: {
      messageId: string;
    }) => {
      queryClient.setQueryData<
        InfiniteData<
          MessagesPage,
          number
        >
      >(
        messageKeys.privateChat(
          peerId
        ),

        (current) =>
          updateMessagesCache(
            current,

            (
              existingMessages
            ) =>
              existingMessages.filter(
                (message) =>
                  message._id !==
                  messageId
              )
          )
      );
    };

    socket.on(
      MESSAGE_SOCKET_EVENTS
        .RECEIVE,
      onMessage
    );

    socket.on(
      MESSAGE_SOCKET_EVENTS
        .DELETE,
      onDelete
    );

    return () => {
      socket.off(
        MESSAGE_SOCKET_EVENTS
          .RECEIVE,
        onMessage
      );

      socket.off(
        MESSAGE_SOCKET_EVENTS
          .DELETE,
        onDelete
      );
    };
  }, [
    socket,
    peerId,
    currentUserId,
    queryClient,
  ]);

  useEffect(() => {
    if (
      !currentUserId ||
      !peerId
    ) {
      return;
    }

    const unread =
      messages.filter(
        (message) =>
          !message.isRead &&
          getMessageReceiverId(
            message
          ) ===
            currentUserId &&
          !readIdsRef.current.has(
            message._id
          )
      );

    if (!unread.length) {
      return;
    }

    for (
      const message of
      unread
    ) {
      readIdsRef.current.add(
        message._id
      );

      void markMessageAsRead(
        message._id
      );
    }

    const unreadIds =
      new Set(
        unread.map(
          (message) =>
            message._id
        )
      );

    queryClient.setQueryData<
      InfiniteData<
        MessagesPage,
        number
      >
    >(
      messageKeys.privateChat(
        peerId
      ),

      (current) =>
        updateMessagesCache(
          current,

          (
            existingMessages
          ) =>
            existingMessages.map(
              (message) =>
                unreadIds.has(
                  message._id
                )
                  ? {
                      ...message,
                      isRead: true,
                    }
                  : message
            )
        )
    );

    queryClient.setQueryData<
      any[]
    >(
      messageKeys.conversations,

      (
        current = []
      ) =>
        current.map(
          (conversation) =>
            String(
              conversation
                .peer?._id
            ) === peerId
              ? {
                  ...conversation,
                  unreadCount: 0,
                }
              : conversation
        )
    );
  }, [
    messages,
    currentUserId,
    peerId,
    queryClient,
  ]);

  const sendText =
    async (
      content: string
    ) => {
      const normalized =
        content.trim();

      if (
        !normalized ||
        !socket ||
        !peerId ||
        !currentUserId
      ) {
        return;
      }

      const clientId =
        `message-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`;

      const temporary:
        Message = {
        _id: clientId,

        clientId,

        status:
          "sending",

        sender:
          currentUserId,

        receiver:
          peerId,

        content:
          normalized,

        isGroupMessage:
          false,

        isRead: true,

        createdAt:
          new Date()
            .toISOString(),
      };

      queryClient.setQueryData<
        InfiniteData<
          MessagesPage,
          number
        >
      >(
        messageKeys.privateChat(
          peerId
        ),

        (current) =>
          updateMessagesCache(
            current,

            (
              existingMessages
            ) => [
              ...existingMessages,
              temporary,
            ]
          )
      );

      try {
        const saved =
          await emitPrivateMessage(
            socket,
            {
              senderId:
                currentUserId,

              receiverId:
                peerId,

              content:
                normalized,

              isGroupMessage:
                false,

              clientId,
            }
          );

        queryClient.setQueryData<
          InfiniteData<
            MessagesPage,
            number
          >
        >(
          messageKeys.privateChat(
            peerId
          ),

          (current) =>
            updateMessagesCache(
              current,

              (
                existingMessages
              ) =>
                existingMessages.map(
                  (message) =>
                    message.clientId ===
                      clientId ||
                    message._id ===
                      clientId
                      ? {
                          ...saved,

                          clientId,

                          status:
                            "sent",
                        }
                      : message
                )
            )
        );

        void queryClient.invalidateQueries({
          queryKey:
            messageKeys.conversations,
        });
      } catch {
        queryClient.setQueryData<
          InfiniteData<
            MessagesPage,
            number
          >
        >(
          messageKeys.privateChat(
            peerId
          ),

          (current) =>
            updateMessagesCache(
              current,

              (
                existingMessages
              ) =>
                existingMessages.map(
                  (message) =>
                    message.clientId ===
                      clientId
                      ? {
                          ...message,
                          status:
                            "failed",
                        }
                      : message
                )
            )
        );

        throw new Error(
          "No se pudo enviar el mensaje."
        );
      }
    };

  const fileMutation =
    useMutation({
      mutationFn: async ({
        content,
        file,
      }: {
        content: string;
        file:
          SelectedMessageFile;
      }) => {
        const formData =
          new FormData();

        formData.append(
          "content",
          content.trim()
        );

        formData.append(
          "receiverId",
          peerId
        );

        formData.append(
          "isGroupMessage",
          "false"
        );

        formData.append(
          "file",

          {
            uri: file.uri,
            name: file.name,
            type: file.type,
          } as any
        );

        return sendFileMessage(
          formData
        );
      },

      onSuccess: (
        saved
      ) => {
        queryClient.setQueryData<
          InfiniteData<
            MessagesPage,
            number
          >
        >(
          messageKeys.privateChat(
            peerId
          ),

          (current) =>
            updateMessagesCache(
              current,

              (
                existingMessages
              ) => {
                if (
                  existingMessages.some(
                    (message) =>
                      message._id ===
                      saved._id
                  )
                ) {
                  return existingMessages;
                }

                return [
                  ...existingMessages,
                  {
                    ...saved,
                    status:
                      "sent",
                  },
                ];
              }
            )
        );

        void queryClient.invalidateQueries({
          queryKey:
            messageKeys.conversations,
        });
      },
    });

  const deleteMutation =
    useMutation({
      mutationFn:
        deleteMessage,

      onMutate: async (
        messageId
      ) => {
        const queryKey =
          messageKeys.privateChat(
            peerId
          );

        await queryClient.cancelQueries({
          queryKey,
        });

        const previous =
          queryClient.getQueryData<
            InfiniteData<
              MessagesPage,
              number
            >
          >(queryKey);

        queryClient.setQueryData<
          InfiniteData<
            MessagesPage,
            number
          >
        >(
          queryKey,

          (current) =>
            updateMessagesCache(
              current,

              (
                existingMessages
              ) =>
                existingMessages.filter(
                  (message) =>
                    message._id !==
                    messageId
                )
            )
        );

        return {
          previous,
          queryKey,
        };
      },

      onError: (
        _error,
        _messageId,
        context
      ) => {
        if (!context) {
          return;
        }

        queryClient.setQueryData(
          context.queryKey,
          context.previous
        );
      },

      onSettled: () => {
        void queryClient.invalidateQueries({
          queryKey:
            messageKeys.conversations,
        });
      },
    });

  return {
    messages,

    isLoading:
      query.isLoading,

    isError:
      query.isError,

    error:
      query.error,

    isRefreshing:
      query.isRefetching,

    isLoadingMore:
      query.isFetchingNextPage,

    hasMore:
      Boolean(
        query.hasNextPage
      ),

    refresh: () => {
      void query.refetch();
    },

    loadMore: () => {
      if (
        query.hasNextPage &&
        !query.isFetchingNextPage
      ) {
        void query.fetchNextPage();
      }
    },

    sendText,

    sendFile: (
      content: string,
      file:
        SelectedMessageFile
    ) =>
      fileMutation.mutateAsync({
        content,
        file,
      }),

    removeMessage:
      deleteMutation
        .mutateAsync,

    sendingFile:
      fileMutation.isPending,

    deletingMessageId:
      deleteMutation.isPending
        ? deleteMutation
            .variables
        : null,
  };
}
