import {
  useEffect,
  useMemo,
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
  fetchMessages,
  MESSAGE_SOCKET_EVENTS,
  sendFileMessage,
} from "../../../../async/services/messageService";

import type {
  Message,
  MessagesPage,
  SelectedMessageFile,
} from "../../../../types/message";

import {
  getMessageGroupId,
} from "../../../../types/message";

import {
  useSocket,
} from "../../../providers/SocketProvider";

import {
  groupKeys,
} from "../groupQueryKeys";

const PAGE_SIZE = 10;

function sortMessages(
  messages: Message[]
): Message[] {
  return [
    ...messages,
  ].sort(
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

function mergePages(
  pages: MessagesPage[]
): Message[] {
  const map =
    new Map<
      string,
      Message
    >();

  for (
    const page of
    [...pages].reverse()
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

  return sortMessages(
    Array.from(
      map.values()
    )
  );
}

function patchFirstPage(
  current:
    InfiniteData<
      MessagesPage,
      number
    > | undefined,

  updater: (
    messages: Message[]
  ) => Message[]
): InfiniteData<
  MessagesPage,
  number
> {
  if (!current) {
    return {
      pages: [
        {
          messages:
            updater([]),
        },
      ],

      pageParams: [
        0,
      ],
    };
  }

  const pages = [
    ...current.pages,
  ];

  if (!pages.length) {
    pages.push({
      messages:
        updater([]),
    });
  } else {
    pages[0] = {
      ...pages[0],

      messages:
        updater(
          pages[0].messages
        ),
    };
  }

  return {
    ...current,
    pages,
  };
}

export function useGroupMessages(
  groupId: string,
  currentUserId: string
) {
  const socket =
    useSocket();

  const queryClient =
    useQueryClient();

  const query =
    useInfiniteQuery({
      queryKey:
        groupKeys.messages(
          groupId
        ),

      enabled:
        Boolean(
          groupId &&
          currentUserId
        ),

      initialPageParam:
        0,

      queryFn: ({
        pageParam,
      }) =>
        fetchMessages(
          groupId,
          true,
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

      staleTime:
        10_000,
    });

  const messages =
    useMemo(
      () =>
        mergePages(
          query.data?.pages ??
            []
        ),

      [
        query.data?.pages,
      ]
    );

  useEffect(() => {
    if (
      !socket ||
      !groupId
    ) {
      return;
    }

    const onMessage = (
      message: Message
    ) => {
      if (
        !message.isGroupMessage
      ) {
        return;
      }

      if (
        getMessageGroupId(
          message
        ) !== groupId
      ) {
        return;
      }

      queryClient.setQueryData<
        InfiniteData<
          MessagesPage,
          number
        >
      >(
        groupKeys.messages(
          groupId
        ),

        (current) =>
          patchFirstPage(
            current,

            (
              existing
            ) => {
              if (
                existing.some(
                  (item) =>
                    item._id ===
                    message._id
                )
              ) {
                return existing;
              }

              return sortMessages([
                ...existing,

                {
                  ...message,
                  status:
                    "sent",
                },
              ]);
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
        groupKeys.messages(
          groupId
        ),

        (current) =>
          patchFirstPage(
            current,

            (
              existing
            ) =>
              existing.filter(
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
    groupId,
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
        !groupId ||
        !currentUserId
      ) {
        return;
      }

      socket.emit(
        MESSAGE_SOCKET_EVENTS.SEND,

        {
          senderId:
            currentUserId,

          groupId,

          content:
            normalized,

          isGroupMessage:
            true,
        }
      );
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
          ""
        );

        formData.append(
          "isGroupMessage",
          "true"
        );

        formData.append(
          "groupId",
          groupId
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
    });

  const deleteMutation =
    useMutation({
      mutationFn:
        deleteMessage,

      onMutate: async (
        messageId
      ) => {
        const queryKey =
          groupKeys.messages(
            groupId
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
            patchFirstPage(
              current,

              (
                existing
              ) =>
                existing.filter(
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
    });

  return {
    messages,

    isLoading:
      query.isLoading,

    isError:
      query.isError,

    error:
      query.error,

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

    sendingFile:
      fileMutation.isPending,

    removeMessage:
      deleteMutation
        .mutateAsync,

    deletingMessageId:
      deleteMutation.isPending
        ? deleteMutation
            .variables
        : null,
  };
}
