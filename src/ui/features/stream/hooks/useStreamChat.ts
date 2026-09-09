import {
  useEffect,
  useState,
} from "react";

import {
  useSocket,
} from "../../../providers/SocketProvider";

import {
  STREAM_SOCKET_EVENTS,
} from "../constants/streamSocketEvents";

export interface StreamChatMessage {
  _id?: string;
  clientId?: string;

  streamId?: string;

  senderId: string;
  username?: string;
  profilePicture?: string;

  content: string;
  timestamp: number;

  fromUserId?: string;
  toUserId?: string;
}

export function useStreamChat(
  streamId: string,
  enabled = true
) {
  const socket =
    useSocket();

  const [
    messages,
    setMessages,
  ] =
    useState<
      StreamChatMessage[]
    >([]);

  useEffect(() => {
    if (
      !enabled ||
      !streamId
    ) {
      return;
    }

    const onMessage = (
      message:
        StreamChatMessage
    ) => {
      if (
        message.streamId &&
        message.streamId !==
          streamId
      ) {
        return;
      }

      setMessages(
        (current) => {
          const id =
            message._id ||
            message.clientId;

          if (
            id &&
            current.some(
              (item) =>
                (
                  item._id ||
                  item.clientId
                ) === id
            )
          ) {
            return current;
          }

          return [
            ...current,
            message,
          ];
        }
      );
    };

    socket.on(
      STREAM_SOCKET_EVENTS
        .CHAT_MESSAGE,
      onMessage
    );

    return () => {
      socket.off(
        STREAM_SOCKET_EVENTS
          .CHAT_MESSAGE,
        onMessage
      );
    };
  }, [
    socket,
    streamId,
    enabled,
  ]);

  const sendMessage = (
    content: string,
    toUserId?: string
  ) => {
    const normalized =
      content.trim();

    if (!normalized) {
      return;
    }

    socket.emit(
      STREAM_SOCKET_EVENTS
        .CHAT_MESSAGE,
      {
        streamId,
        content:
          normalized,

        toUserId,
      }
    );
  };

  return {
    messages,
    sendMessage,
  };
}
