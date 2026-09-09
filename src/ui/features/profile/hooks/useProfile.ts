import {
  useQuery,
} from "@tanstack/react-query";

import {
  fetchMyProfile,
  fetchProfileById,
} from "../../../../async/services/profileService";

export const profileKeys = {
  all: [
    "profile",
  ] as const,

  me: [
    "profile",
    "me",
  ] as const,

  public: (
    userId: string
  ) =>
    [
      "profile",
      "public",
      userId,
    ] as const,
};

type UseProfileOptions = {
  userId?: string;
  enabled?: boolean;
};

export function useProfile({
  userId,
  enabled = true,
}: UseProfileOptions = {}) {
  const normalizedUserId =
    userId?.trim() || "";

  const isPublicProfile =
    Boolean(
      normalizedUserId
    );

  return useQuery({
    queryKey: isPublicProfile
      ? profileKeys.public(
          normalizedUserId
        )
      : profileKeys.me,

    queryFn: () =>
      isPublicProfile
        ? fetchProfileById(
            normalizedUserId
          )
        : fetchMyProfile(),

    enabled:
      enabled &&
      (
        !isPublicProfile ||
        Boolean(
          normalizedUserId
        )
      ),

    staleTime:
      5 * 60 * 1000,
  });
}

export function useMyProfile(
  enabled = true
) {
  return useProfile({
    enabled,
  });
}

export function usePublicProfile(
  userId: string,
  enabled = true
) {
  return useProfile({
    userId,
    enabled:
      enabled &&
      Boolean(
        userId.trim()
      ),
  });
}
