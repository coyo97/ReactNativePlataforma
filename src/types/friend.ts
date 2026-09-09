import type {
  UserProfile,
} from "./profile";

export type FriendshipStatus =
  | "self"
  | "none"
  | "friend"
  | "request_sent"
  | "request_received"
  | "blocked";

export interface FriendUserProfile {
  profilePicture?: string;
}

export interface FriendUser
  extends UserProfile {
  profile?: FriendUserProfile;

  status?:
    | FriendshipStatus
    | string;
}

export function getFriendUserPicture(
  user?: FriendUser | null
): string | undefined {
  return (
    user?.profilePicture ||
    user?.profile?.profilePicture
  );
}

export function getFriendshipStatus(
  user:
    | FriendUser
    | UserProfile,

  currentUserId?: string
): FriendshipStatus {
  if (
    currentUserId &&
    user._id === currentUserId
  ) {
    return "self";
  }

  switch (
    user.status
      ?.trim()
      .toLowerCase()
  ) {
    case "self":
      return "self";

    case "friend":
    case "friends":
      return "friend";

    case "request_sent":
    case "request-sent":
      return "request_sent";

    case "request_received":
    case "request-received":
      return "request_received";

    case "blocked":
      return "blocked";
  }

  if (user.isFriend) {
    return "friend";
  }

  if (
    user.hasSentRequest
  ) {
    return "request_sent";
  }

  if (
    user.hasReceivedRequest
  ) {
    return "request_received";
  }

  return "none";
}

export function getFriendshipStatusLabel(
  status: FriendshipStatus
): string | null {
  switch (status) {
    case "self":
      return "Este es tu perfil";

    case "friend":
      return "Ya son amigos";

    case "request_sent":
      return "Solicitud enviada";

    case "request_received":
      return "Te envió una solicitud";

    case "blocked":
      return "Usuario bloqueado";

    case "none":
    default:
      return null;
  }
}
