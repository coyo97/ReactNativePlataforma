import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  fetchConversations,
  MESSAGE_SOCKET_EVENTS,
} from "../../../../async/services/messageService";

import type {
  ConversationSummary,
  Message,
  PresenceUpdate,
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

function getMessagePreview(
  message: Message
): string {
  if (
    message.content?.trim()
  ) {
    return message.content.trim();
  }

  if (message.filePath) {
    return "📎 Archivo";
  }

  return "Mensaje";
}

export function useConversations(
  currentUserId: string,
  currentPeerId = ""
) {
  const socket =
    useSocket();

  const queryClient =
    useQueryClient();

  const [
    onlineIds,
    setOnlineIds,
  ] =
    useState<Set<string>>(
      new Set()
    );

  const processedIdsRef =
    useRef<Set<string>>(
      new Set()
    );

  const query =
    useQuery({
      queryKey:
        messageKeys.conversations,

      queryFn: () =>
        fetchConversations(
          0,
          50
        ),

      enabled:
        Boolean(
          currentUserId
        ),

      staleTime: 20_000,
    });

  useEffect(() => {
    if (!socket) {
      return;
    }

    socket.emit(
      MESSAGE_SOCKET_EVENTS
        .PRESENCE_LIST,

      (
        ids: string[]
      ) => {
        setOnlineIds(
          new Set(
            ids.map(String)
          )
        );
      }
    );

    const onPresence = ({
      userId,
      online,
    }: PresenceUpdate) => {
      setOnlineIds(
        (previous) => {
          const next =
            new Set(
              previous
            );

          if (online) {
            next.add(
              String(userId)
            );
          } else {
            next.delete(
              String(userId)
            );
          }

          return next;
        }
      );
    };

    socket.on(
      MESSAGE_SOCKET_EVENTS
        .PRESENCE_UPDATE,
      onPresence
    );

    return () => {
      socket.off(
        MESSAGE_SOCKET_EVENTS
          .PRESENCE_UPDATE,
        onPresence
      );
    };
  }, [socket]);

  useEffect(() => {
    if (
      !socket ||
      !currentUserId
    ) {
      return;
    }

    const onMessage = (
      message: Message
    ) => {
      if (
        message.isGroupMessage
      ) {
        return;
      }

      if (
        processedIdsRef.current.has(
          message._id
        )
      ) {
        return;
      }

      processedIdsRef.current.add(
        message._id
      );

      const senderId =
        getMessageSenderId(
          message
        );

      const receiverId =
        getMessageReceiverId(
          message
        );

      if (
        !senderId ||
        !receiverId
      ) {
        return;
      }

      const incoming =
        senderId !==
        currentUserId;

      const peerId =
        incoming
          ? senderId
          : receiverId;

      queryClient.setQueryData<
        ConversationSummary[]
      >(
        messageKeys.conversations,

        (
          current = []
        ) => {
          const existing =
            current.find(
              (conversation) =>
                String(
                  conversation
                    .peer._id
                ) === peerId
            );

          const remaining =
            current.filter(
              (conversation) =>
                String(
                  conversation
                    .peer._id
                ) !== peerId
            );

          const unreadIncrement =
            incoming &&
            currentPeerId !==
              peerId
              ? 1
              : 0;

          const updated:
            ConversationSummary = {
            peer:
              existing?.peer ?? {
                _id: peerId,
                username:
                  typeof message.sender ===
                  "object"
                    ? message.sender
                        .username
                    : "Usuario",
              },

            lastMessageAt:
              message.createdAt,

            lastMessage: {
              content:
                getMessagePreview(
                  message
                ),

              createdAt:
                message.createdAt,

              sender:
                message.sender,

              filePath:
                message.filePath,

              fileType:
                message.fileType,
            },

            unreadCount:
              currentPeerId ===
              peerId
                ? 0
                : (
                    existing
                      ?.unreadCount ??
                    0
                  ) +
                  unreadIncrement,
          };

          return [
            updated,
            ...remaining,
          ];
        }
      );
    };

    socket.on(
      MESSAGE_SOCKET_EVENTS
        .RECEIVE,
      onMessage
    );

    return () => {
      socket.off(
        MESSAGE_SOCKET_EVENTS
          .RECEIVE,
        onMessage
      );
    };
  }, [
    socket,
    currentUserId,
    currentPeerId,
    queryClient,
  ]);

  const markConversationOpened = (
    peerId: string
  ) => {
    queryClient.setQueryData<
      ConversationSummary[]
    >(
      messageKeys.conversations,

      (
        current = []
      ) =>
        current.map(
          (conversation) =>
            String(
              conversation
                .peer._id
            ) === peerId
              ? {
                  ...conversation,
                  unreadCount: 0,
                }
              : conversation
        )
    );
  };

  return {
    conversations:
      query.data ?? [],

    onlineIds,

    isLoading:
      query.isLoading,

    isError:
      query.isError,

    error:
      query.error,

    isRefreshing:
      query.isRefetching,

    refresh: () => {
      void query.refetch();
    },

    markConversationOpened,
  };
}
