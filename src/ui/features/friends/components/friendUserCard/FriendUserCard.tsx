import React, {
  memo,
} from "react";

import {
  Pressable,
  View,
} from "react-native";

import type {
  FriendUser,
} from "../../../../../types/friend";

import {
  getFriendUserPicture,
} from "../../../../../types/friend";

import {
  getProfileFullName,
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

type UserCardAction = {
  label: string;

  onPress: () => void;

  variant?:
    | "primary"
    | "neutral"
    | "danger";

  loading?: boolean;
  disabled?: boolean;
};

type FriendUserCardProps = {
  user: FriendUser;

  baseUrl: string;

  statusLabel?: string | null;

  showEmail?: boolean;

  primaryAction?:
    UserCardAction;

  secondaryAction?:
    UserCardAction;

  onPress?: () => void;
};

function resolvePicture(
  baseUrl: string,
  picture?: string
): string | undefined {
  if (!picture) {
    return undefined;
  }

  if (
    /^https?:\/\//i.test(
      picture
    )
  ) {
    return picture;
  }

  return `${baseUrl.replace(
    /\/+$/,
    ""
  )}/${picture
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")}`;
}

function ActionButton({
  action,
}: {
  action: UserCardAction;
}) {
  if (
    action.variant ===
    "danger"
  ) {
    return (
      <AppButton
        label={action.label}
        size="sm"
        variant="danger"
        appearance="outline"
        loading={
          action.loading
        }
        disabled={
          action.disabled
        }
        onPress={
          action.onPress
        }
        style={{
          flex: 1,
        }}
      />
    );
  }

  if (
    action.variant ===
    "neutral"
  ) {
    return (
      <AppButton
        label={action.label}
        size="sm"
        variant="ghost"
        appearance="outline"
        loading={
          action.loading
        }
        disabled={
          action.disabled
        }
        onPress={
          action.onPress
        }
        style={{
          flex: 1,
        }}
      />
    );
  }

  return (
    <AppButton
      label={action.label}
      size="sm"
      loading={
        action.loading
      }
      disabled={
        action.disabled
      }
      onPress={
        action.onPress
      }
      style={{
        flex: 1,
      }}
    />
  );
}

function FriendUserCard({
  user,

  baseUrl,

  statusLabel,

  showEmail = false,

  primaryAction,
  secondaryAction,

  onPress,
}: FriendUserCardProps) {
  const { theme } =
    useAppTheme();

  const fullName =
    getProfileFullName(
      user
    );

  const picture =
    resolvePicture(
      baseUrl,
      getFriendUserPicture(
        user
      )
    );

  const busy =
    Boolean(
      primaryAction?.loading ||
      secondaryAction?.loading
    );

  return (
    <AppCard
      style={{
        gap:
          theme.spacing.md,
      }}
    >
      <Pressable
        disabled={!onPress}
        onPress={onPress}
        style={({
          pressed,
        }) => ({
          flexDirection: "row",
          alignItems: "center",

          gap:
            theme.spacing.md,

          opacity:
            pressed
              ? 0.75
              : 1,
        })}
      >
        <AppAvatar
          name={fullName}
          uri={picture}
          size={46}
        />

        <View
          style={{
            flex: 1,

            gap:
              theme.spacing.xs,
          }}
        >
          <AppText variant="labelMd">
            {fullName}
          </AppText>

          {showEmail &&
          user.email ? (
            <AppText
              variant="captionMd"
              color="secondary"
              numberOfLines={1}
            >
              {user.email}
            </AppText>
          ) : null}

          {statusLabel ? (
            <AppText
              variant="captionMd"
              color="accent"
            >
              {statusLabel}
            </AppText>
          ) : null}
        </View>
      </Pressable>

      {primaryAction ||
      secondaryAction ? (
        <View
          style={{
            flexDirection: "row",

            gap:
              theme.spacing.sm,
          }}
        >
          {secondaryAction ? (
            <ActionButton
              action={{
                ...secondaryAction,
                disabled:
                  busy &&
                  !secondaryAction
                    .loading,
              }}
            />
          ) : null}

          {primaryAction ? (
            <ActionButton
              action={{
                ...primaryAction,
                disabled:
                  busy &&
                  !primaryAction
                    .loading,
              }}
            />
          ) : null}
        </View>
      ) : null}
    </AppCard>
  );
}

export default memo(
  FriendUserCard
);
