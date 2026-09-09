import {
  del,
  get,
  put,
} from "../api";

import getEnvVariables from "../../config/configEnvs";

import {
  AUTHOR_BY_ID,
  PROFILE,
  PROFILE_PHOTO,
} from "../routes/profileRoutes";

import type {
  ProfileApiResponse,
  UserProfile,
} from "../../types/profile";

import {
  normalizeProfileResponse,
} from "../../types/profile";

const {
  HOST,
  SERVICE,
} = getEnvVariables();

const url = (
  path: string
): string =>
  `${HOST}${SERVICE}${path}`;

export async function fetchMyProfile(): Promise<UserProfile> {
  const response =
    await get<ProfileApiResponse>(
      url(PROFILE)
    );

  return normalizeProfileResponse(
    response
  );
}

export async function fetchProfileById(
  userId: string
): Promise<UserProfile> {
  const normalizedUserId =
    userId.trim();

  if (!normalizedUserId) {
    throw new Error(
      "No se recibió el usuario del perfil."
    );
  }

  /*
   * El perfil público del autor utiliza:
   * GET /authors/:userId
   */
  const response =
    await get<ProfileApiResponse>(
      url(
        AUTHOR_BY_ID(
          normalizedUserId
        )
      )
    );

  return normalizeProfileResponse(
    response
  );
}

export async function updateMyProfile(
  formData: FormData
): Promise<UserProfile> {
  const response =
    await put<ProfileApiResponse>(
      url(PROFILE),
      formData,
      true
    );

  return normalizeProfileResponse(
    response
  );
}

export async function deleteMyProfilePhoto(): Promise<UserProfile> {
  const response =
    await del<ProfileApiResponse>(
      url(PROFILE_PHOTO)
    );

  return normalizeProfileResponse(
    response
  );
}

export const getUserProfile =
  fetchMyProfile;

export async function updateUserProfile(
  formData: FormData
): Promise<void> {
  await updateMyProfile(
    formData
  );
}
