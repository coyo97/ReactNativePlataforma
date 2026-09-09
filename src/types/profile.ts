export interface ProfileFaculty {
  _id?: string;
  name: string;
}

export interface ProfileCareer {
  _id: string;
  name: string;
  description?: string;
  faculty?: ProfileFaculty;
}

export interface UserProfile {
  _id: string;

  username: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;

  email?: string;

  careers?: ProfileCareer[];
  faculty?: ProfileFaculty;

  bio?: string;
  interests?: string[];

  profilePicture?: string;

  status?: string;

  createdAt?: string;
  registeredAt?: string;

  isFriend?: boolean;
  hasSentRequest?: boolean;
  hasReceivedRequest?: boolean;
}

export type ProfileApiResponse =
  | UserProfile
  | {
      profile: UserProfile;
    }
  | {
      author: UserProfile;
    };

export function normalizeProfileResponse(
  response: ProfileApiResponse
): UserProfile {
  if (
    response &&
    typeof response === "object" &&
    "profile" in response &&
    response.profile
  ) {
    return response.profile;
  }

  if (
    response &&
    typeof response === "object" &&
    "author" in response &&
    response.author
  ) {
    return response.author;
  }

  return response as UserProfile;
}

export function getProfileFullName(
  profile?: UserProfile | null
): string {
  if (!profile) {
    return "Usuario";
  }

  const fullName = [
    profile.username,
    profile.apellidoPaterno,
    profile.apellidoMaterno,
  ]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(" ");

  return (
    fullName ||
    profile.username ||
    "Usuario"
  );
}

export function getProfileRelationshipLabel(
  profile?: UserProfile | null
): string | null {
  if (!profile) {
    return null;
  }

  if (profile.isFriend) {
    return "Ya son amigos";
  }

  if (profile.hasSentRequest) {
    return "Solicitud enviada";
  }

  if (profile.hasReceivedRequest) {
    return "Solicitud recibida";
  }

  return null;
}
