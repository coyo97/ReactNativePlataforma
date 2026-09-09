export type MessageStatus =
  | "sending"
  | "sent"
  | "failed";

export interface MessageProfile {
  profilePicture?: string;
}

export interface MessageUser {
  _id: string;
  username: string;

  profile?: MessageProfile;
  profilePicture?: string;
}

export type MessageUserReference =
  | string
  | MessageUser;

export interface Message {
  _id: string;

  clientId?: string;
  status?: MessageStatus;

  sender: MessageUserReference;
  receiver?: MessageUserReference | null;

  content: string;

  isGroupMessage: boolean;
groupId?:
  | string
  | {
      _id: string;
    }
  | null;
  filePath?: string;
  fileType?: string;
  originalName?: string;

  isRead: boolean;

  createdAt: string;
  updatedAt?: string;
}

export interface PeerSummary {
  _id: string;
  username: string;

  profile?: MessageProfile;
  profilePicture?: string;
}

export interface ConversationSummary {
  peer: PeerSummary;

  lastMessageAt: string | null;

  lastMessage?: {
    content?: string;
    createdAt?: string;

    sender?:
      | string
      | MessageUser;

    filePath?: string;
    fileType?: string;
  } | null;

  unreadCount: number;

  pinned?: boolean;
  muted?: boolean;
}

export interface MessagesPage {
  messages: Message[];
}

export interface SelectedMessageFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

export function getMessageUserId(
  value?: MessageUserReference | null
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

  return value._id || "";
}

export function getMessageSenderId(
  message: Message
): string {
  return getMessageUserId(
    message.sender
  );
}

export function getMessageReceiverId(
  message: Message
): string {
  return getMessageUserId(
    message.receiver
  );
}

export function getPeerPicture(
  peer?: PeerSummary | null
): string | undefined {
  return (
    peer?.profilePicture ||
    peer?.profile?.profilePicture
  );
}

export function isMessageImage(
  message: Message
): boolean {
  return Boolean(
    message.fileType?.startsWith(
      "image/"
    )
  );
}

export function getMessageGroupId(
  message: Message
): string {
  const value =
    message.groupId;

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

export function getMessageSenderName(
  message: Message
): string {
  if (
    typeof message.sender ===
    "string"
  ) {
    return "Usuario";
  }

  return (
    message.sender.username ||
    "Usuario"
  );
}
