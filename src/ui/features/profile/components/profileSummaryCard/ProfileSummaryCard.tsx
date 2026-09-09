import React, {
  memo,
  useMemo,
} from "react";

import {
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  UserProfile,
} from "../../../../../types/profile";

import {
  getProfileFullName,
  getProfileRelationshipLabel,
} from "../../../../../types/profile";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppAvatar,
  AppButton,
  AppCard,
  AppText,
} from "../../../../shared/atoms";

import {
  TagList,
} from "../../../../shared/molecules";

type ProfileSummaryCardProps = {
  profile: UserProfile;

  baseUrl: string;

  isOwnProfile?: boolean;
  showEmail?: boolean;

  canEdit?: boolean;

  onEdit?: () => void;
  onPhotoPress?: () => void;
};

function resolveProfilePicture(
  baseUrl: string,
  profilePicture?: string
): string | undefined {
  if (!profilePicture) {
    return undefined;
  }

  if (
    /^https?:\/\//i.test(
      profilePicture
    )
  ) {
    return profilePicture;
  }

  return `${baseUrl.replace(
    /\/+$/,
    ""
  )}/${profilePicture
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")}`;
}

function unique(
  values:
    Array<
      string | undefined
    >
): string[] {
  return Array.from(
    new Set(
      values
        .map((value) =>
          value?.trim()
        )
        .filter(
          Boolean
        ) as string[]
    )
  );
}

function ProfileSummaryCard({
  profile,

  baseUrl,

  isOwnProfile = false,

  showEmail =
    isOwnProfile,

  canEdit = false,

  onEdit,
  onPhotoPress,
}: ProfileSummaryCardProps) {
  const { theme } =
    useAppTheme();

  const fullName =
    getProfileFullName(
      profile
    );

  const relationship =
    isOwnProfile
      ? null
      : getProfileRelationshipLabel(
          profile
        );

  const avatarUrl =
    resolveProfilePicture(
      baseUrl,
      profile.profilePicture
    );

  const facultyNames =
    useMemo(
      () =>
        unique([
          profile.faculty?.name,

          ...(profile.careers?.map(
            (career) =>
              career.faculty
                ?.name
          ) ?? []),
        ]),

      [
        profile.faculty,
        profile.careers,
      ]
    );

  const careerNames =
    profile.careers
      ?.map(
        (career) =>
          career.name
      )
      .filter(Boolean) ??
    [];

  return (
    <AppCard
      variant="elevated"
      style={{
        gap:
          theme.spacing
            .sectionGap,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent:
            "space-between",

          alignItems: "center",

          gap:
            theme.spacing.md,
        }}
      >
        <AppText variant="h3">
          Perfil
        </AppText>

        {isOwnProfile &&
        canEdit &&
        onEdit ? (
          <AppButton
            label="Editar"
            size="sm"
            iconName="edit"
            onPress={onEdit}
          />
        ) : null}
      </View>

      <View
        style={{
          alignItems: "center",

          gap:
            theme.spacing.sm,
        }}
      >
        <AppAvatar
          name={fullName}
          uri={avatarUrl}
          size={112}
          onPress={
            onPhotoPress
          }
        />

        <AppText
          variant="h2"
          align="center"
        >
          {fullName}
        </AppText>

        {careerNames.length ? (
          <AppText
            variant="bodySm"
            color="secondary"
            align="center"
          >
            {careerNames.join(
              ", "
            )}
          </AppText>
        ) : null}

        {showEmail &&
        profile.email ? (
          <AppText
            variant="bodySm"
            color="secondary"
            align="center"
          >
            {profile.email}
          </AppText>
        ) : null}

        {relationship ? (
          <View
            style={{
              flexDirection:
                "row",

              alignItems:
                "center",

              gap:
                theme.spacing.xs,

              paddingHorizontal:
                theme.spacing.md,

              paddingVertical:
                theme.spacing.xs,

              borderRadius:
                theme.radius
                  .infinity,

              backgroundColor:
                theme.colors
                  .feedback
                  .infoSurface,
            }}
          >
            <MaterialIcons
              name={
                profile.isFriend
                  ? "people"
                  : "person-add-alt"
              }
              size={17}
              color={
                theme.colors.text
                  .accent
              }
            />

            <AppText
              variant="labelSm"
              color="accent"
            >
              {relationship}
            </AppText>
          </View>
        ) : null}
      </View>

      {facultyNames.length ? (
        <View
          style={{
            gap:
              theme.spacing.xs,
          }}
        >
          <AppText variant="labelLg">
            Facultad
          </AppText>

          <AppText
            variant="bodyMd"
            color="secondary"
          >
            {facultyNames.join(
              ", "
            )}
          </AppText>
        </View>
      ) : null}

      <View
        style={{
          gap:
            theme.spacing.xs,
        }}
      >
        <AppText variant="labelLg">
          Biografía
        </AppText>

        <AppText
          variant="bodyMd"
          color={
            profile.bio?.trim()
              ? "primary"
              : "secondary"
          }
          style={{
            lineHeight: 22,
          }}
        >
          {profile.bio?.trim() ||
            "Sin biografía por ahora."}
        </AppText>
      </View>

      <View
        style={{
          gap:
            theme.spacing.sm,
        }}
      >
        <AppText variant="labelLg">
          Intereses
        </AppText>

        {profile.interests
          ?.length ? (
          <TagList
            tags={
              profile.interests
            }
          />
        ) : (
          <AppText
            variant="bodySm"
            color="secondary"
          >
            Aún no se añadieron intereses.
          </AppText>
        )}
      </View>

      {!careerNames.length ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",

            gap:
              theme.spacing.sm,

            padding:
              theme.spacing.md,

            borderRadius:
              theme.radius.md,

            backgroundColor:
              theme.colors
                .surface
                .subtle,
          }}
        >
          <MaterialIcons
            name="school"
            size={20}
            color={
              theme.colors.text
                .muted
            }
          />

          <AppText
            variant="bodySm"
            color="secondary"
          >
            No tiene una carrera asignada todavía.
          </AppText>
        </View>
      ) : null}
    </AppCard>
  );
}

export default memo(
  ProfileSummaryCard
);
