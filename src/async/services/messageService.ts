import type {
  Socket,
} from "socket.io-client";

import {
  del,
  get,
  post,
} from "../api";

import getEnvVariables from "../../config/configEnvs";

import * as R from "../routes/messageRoutes";

import type {
  ConversationSummary,
  Message,
  MessagesPage,
} from "../../types/message";

const {
  HOST,
  SERVICE,
} = getEnvVariables();

const url = (
  path: string
): string =>
  `${HOST}${SERVICE}${path}`;

export const MESSAGE_SOCKET_EVENTS = {
  SEND:
    "send-message",

  RECEIVE:
    "receive-message",

  DELETE:
    "message-deleted",

  PRESENCE_LIST:
    "presence:list",

  PRESENCE_UPDATE:
    "presence:update",
} as const;

export interface SendPrivateMessagePayload {
  senderId: string;
  receiverId: string;

  content: string;

  isGroupMessage: false;

  clientId: string;
}

export interface SendMessageAck {
  ok: boolean;

  message?: Message;

  clientId?: string;

  error?: string;
}

export interface PresenceUpdate {
  userId: string;
  online: boolean;
}

export async function fetchMessages(
  chatId: string,
  isGroup: boolean,
  skip = 0,
  limit = 10
): Promise<MessagesPage> {
  return get<MessagesPage>(
    url(
      isGroup
        ? R.GROUP_MESSAGES(
            chatId
          )
        : R.PRIVATE_MESSAGES(
            chatId
          )
    ),
    {
      skip,
      limit,
    }
  );
}

export async function fetchConversations(
  skip = 0,
  limit = 50
): Promise<ConversationSummary[]> {
  const response =
    await get<{
      conversations?:
        ConversationSummary[];
    }>(
      url(
        R.MESSAGE_CONVERSATIONS
      ),
      {
        skip,
        limit,
      }
    );

  return (
    response.conversations ??
    []
  );
}

export async function markMessageAsRead(
  messageId: string
): Promise<Message> {
  const response =
    await post<{
      message: Message;
    }>(
      url(
        R.MESSAGE_MARK_READ
      ),
      {
        messageId,
      }
    );

  return response.message;
}

export async function sendFileMessage(
  formData: FormData
): Promise<Message> {
  const response =
    await post<{
      message: Message;
    }>(
      url(
        R.MESSAGE_SEND_FILE
      ),
      formData,
      true
    );

  return response.message;
}

export async function deleteMessage(
  messageId: string
): Promise<void> {
  await del<void>(
    url(
      R.MESSAGE_BY_ID(
        messageId
      )
    )
  );
}

export async function searchMessages(
  chatId: string,
  query: string,
  skip = 0,
  limit = 50
): Promise<Message[]> {
  const response =
    await get<{
      messages?: Message[];
    }>(
      url(
        R.MESSAGE_SEARCH
      ),
      {
        chatId,
        isGroup: false,
        q: query.trim(),
        skip,
        limit,
      }
    );

  return response.messages ?? [];
}

export function emitPrivateMessage(
  socket: Socket,
  payload: SendPrivateMessagePayload
): Promise<Message> {
  return new Promise(
    (
      resolve,
      reject
    ) => {
      let completed = false;

      const timeout =
        setTimeout(() => {
          if (completed) {
            return;
          }

          completed = true;

          reject(
            new Error(
              "El servidor no confirmó el mensaje."
            )
          );
        }, 10_000);

      socket.emit(
        MESSAGE_SOCKET_EVENTS.SEND,
        payload,

        (
          ack?: SendMessageAck
        ) => {
          if (completed) {
            return;
          }

          completed = true;

          clearTimeout(
            timeout
          );

          if (
            ack?.ok &&
            ack.message
          ) {
            resolve(
              ack.message
            );

            return;
          }

          reject(
            new Error(
              ack?.error ||
                "No se pudo enviar el mensaje."
            )
          );
        }
      );
    }
  );
}
