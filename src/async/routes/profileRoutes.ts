const PROFILE_BASE =
  "/profile";

const AUTHORS_BASE =
  "/authors";

export const PROFILE =
  PROFILE_BASE;

export const PROFILE_BY_ID = (
  userId: string
): string =>
  `${PROFILE_BASE}/${userId}`;

export const AUTHOR_BY_ID = (
  userId: string
): string =>
  `${AUTHORS_BASE}/${userId}`;

export const PROFILE_PHOTO =
  `${PROFILE_BASE}/photo`;

export default {
  PROFILE,
  PROFILE_BY_ID,
  AUTHOR_BY_ID,
  PROFILE_PHOTO,
};
