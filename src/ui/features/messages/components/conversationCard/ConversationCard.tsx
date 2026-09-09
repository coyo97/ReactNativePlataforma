import React, {
  memo,
} from "react";

import {
  Pressable,
  View,
} from "react-native";

import type {
  ConversationSummary,
} from "../../../../../types/message";

import {
  getPeerPicture,
} from "../../../../../types/message";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppAvatar,
  AppBadge,
  AppCard,
  AppText,
} from "../../../../shared/atoms";

type ConversationCardProps = {
  conversation:
    ConversationSummary;

  baseUrl: string;

  online?: boolean;
  selected?: boolean;

  onPress: () => void;
};

function resolvePicture(
  baseUrl: string,
  value?: string
): string | undefined {
  if (!value) {
    return undefined;
  }

  if (
    /^https?:\/\//i.test(
      value
    )
  ) {
    return value;
  }

  return `${baseUrl.replace(
    /\/+$/,
    ""
  )}/${value
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")}`;
}

function formatTime(
  value?: string | null
): string {
  if (!value) {
    return "";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "";
  }

  const today =
    new Date();

  if (
    date.toDateString() ===
    today.toDateString()
  ) {
    return date.toLocaleTimeString(
      "es-BO",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  }

  return date.toLocaleDateString(
    "es-BO",
    {
      day: "2-digit",
      month: "2-digit",
    }
  );
}

function ConversationCard({
  conversation,

  baseUrl,

  online = false,
  selected = false,

  onPress,
}: ConversationCardProps) {
  const { theme } =
    useAppTheme();

  const picture =
    resolvePicture(
      baseUrl,
      getPeerPicture(
        conversation.peer
      )
    );

  const preview =
    conversation.lastMessage
      ?.content?.trim() ||
    (
      conversation.lastMessage
        ?.filePath
        ? "📎 Archivo"
        : "Iniciar conversación"
    );

  return (
    <Pressable
      onPress={onPress}
      style={({
        pressed,
      }) => ({
        opacity:
          pressed
            ? 0.78
            : 1,
      })}
    >
      <AppCard
        variant={
          selected
            ? "subtle"
            : "default"
        }
        style={{
          flexDirection: "row",
          alignItems: "center",

          gap:
            theme.spacing.md,
        }}
      >
        <View>
          <AppAvatar
            name={
              conversation.peer
                .username
            }
            uri={picture}
            size={48}
          />

          {online ? (
            <View
              style={{
                position:
                  "absolute",

                right: 0,
                bottom: 1,

                width: 13,
                height: 13,

                borderRadius: 999,

                backgroundColor:
                  theme.colors
                    .feedback
                    .success,

                borderWidth: 2,

                borderColor:
                  theme.colors
                    .surface.card,
              }}
            />
          ) : null}
        </View>

        <View
          style={{
            flex: 1,

            gap:
              theme.spacing.xs,
          }}
        >
          <View
            style={{
              flexDirection:
                "row",

              alignItems:
                "center",

              gap:
                theme.spacing.sm,
            }}
          >
            <AppText
              variant="labelMd"
              numberOfLines={1}
              style={{
                flex: 1,
              }}
            >
              {
                conversation.peer
                  .username
              }
            </AppText>

            <AppText
              variant="captionMd"
              color="secondary"
            >
              {formatTime(
                conversation
                  .lastMessageAt
              )}
            </AppText>
          </View>

          <View
            style={{
              flexDirection:
                "row",

              alignItems:
                "center",

              gap:
                theme.spacing.sm,
            }}
          >
            <AppText
              variant="bodySm"
              color="secondary"
              numberOfLines={1}
              style={{
                flex: 1,
              }}
            >
              {preview}
            </AppText>

            {conversation.unreadCount >
            0 ? (
              <AppBadge
                label={String(
                  Math.min(
                    conversation
                      .unreadCount,
                    99
                  )
                )}
                variant="error"
              />
            ) : null}
          </View>
        </View>
      </AppCard>
    </Pressable>
  );
}

export default memo(
  ConversationCard
);
