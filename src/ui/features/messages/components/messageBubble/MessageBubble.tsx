import React, {
  memo,
} from "react";

import {
  Image,
  Linking,
  Pressable,
  View,
} from "react-native";

import type {
  Message,
} from "../../../../../types/message";

import {
  isMessageImage,
} from "../../../../../types/message";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppIconButton,
  AppText,
} from "../../../../shared/atoms";

type MessageBubbleProps = {
  message: Message;

  own: boolean;

  baseUrl: string;

  deleting?: boolean;

  senderName?: string;

  showSenderName?: boolean;
    onOpenImage?: (
    uri: string
  ) => void;

  onDelete?: () => void;
};

function resolveFileUrl(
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

function formatMessageTime(
  value: string
): string {
  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "";
  }

  return date.toLocaleTimeString(
    "es-BO",
    {
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}

function MessageBubble({
  message,

  own,

  baseUrl,

  deleting = false,

  senderName,

  showSenderName = false,
onOpenImage,
  onDelete,
}: MessageBubbleProps) {
  const { theme } =
    useAppTheme();

  const fileUrl =
    resolveFileUrl(
      baseUrl,
      message.filePath
    );

  const failed =
    message.status ===
    "failed";

  const sending =
    message.status ===
    "sending";

  return (
    <View
      style={{
        alignItems:
          own
            ? "flex-end"
            : "flex-start",

        paddingHorizontal:
          theme.spacing
            .screenPaddingHorizontal,

        marginVertical:
          theme.spacing.xs,
      }}
    >
      <View
        style={{
          maxWidth: "82%",

          gap:
            theme.spacing.xs,

          paddingHorizontal:
            theme.spacing.md,

          paddingVertical:
            theme.spacing.sm,

          borderRadius:
            theme.radius.lg,

          backgroundColor:
            own
              ? theme.colors
                  .brand.primary
              : theme.colors
                  .surface.card,

          borderWidth:
            own
              ? 0
              : 1,

          borderColor:
            theme.colors
              .border
              .default,

          opacity:
            sending
              ? 0.65
              : 1,
        }}
      >
        {showSenderName &&
        !own &&
        senderName ? (
          <AppText
            variant="labelSm"
            style={{
              color:
                theme.colors
                  .brand
                  .primary,
            }}
          >
            {senderName}
          </AppText>
        ) : null}

        {fileUrl &&
        isMessageImage(
          message
        ) ? (
          <Pressable
  accessibilityRole="imagebutton"
  accessibilityLabel="Ver imagen en pantalla completa"
  onPress={() => {
    if (onOpenImage) {
      onOpenImage(
        fileUrl
      );

      return;
    }

    void Linking.openURL(
      fileUrl
    );
  }}
>
            <Image
             source={{
                uri: fileUrl,
              }}
              resizeMode="cover"
              style={{
                width: 220,
                height: 180,

                maxWidth:
                  "100%",

                borderRadius:
                  theme.radius.md,

                backgroundColor:
                  theme.colors
                    .surface
                    .subtle,
              }}
            />
          </Pressable>
        ) : null}

        {fileUrl &&
        !isMessageImage(
          message
        ) ? (
          <Pressable
            onPress={() => {
              void Linking.openURL(
                fileUrl
              );
            }}
            style={{
              padding:
                theme.spacing.sm,

              borderRadius:
                theme.radius.md,

              backgroundColor:
                own
                  ? "rgba(255,255,255,0.15)"
                  : theme.colors
                      .surface
                      .subtle,
            }}
          >
            <AppText
              variant="labelSm"
              style={{
                color:
                  own
                    ? theme
                        .colors
                        .text
                        .inverse
                    : theme
                        .colors
                        .text
                        .primary,
              }}
            >
              📎{" "}
              {message.originalName ||
                "Abrir archivo"}
            </AppText>
          </Pressable>
        ) : null}

        {message.content
          ?.trim() ? (
          <AppText
            variant="bodyMd"
            style={{
              color:
                own
                  ? theme
                      .colors
                      .text
                      .inverse
                  : theme
                      .colors
                      .text
                      .primary,

              lineHeight: 21,
            }}
          >
            {message.content}
          </AppText>
        ) : null}

        <View
          style={{
            flexDirection:
              "row",

            justifyContent:
              "flex-end",

            alignItems:
              "center",

            gap:
              theme.spacing.xs,
          }}
        >
          <AppText
            variant="captionMd"
            style={{
              color:
                own
                  ? "rgba(255,255,255,0.76)"
                  : theme
                      .colors
                      .text
                      .secondary,
            }}
          >
            {sending
              ? "Enviando..."
              : failed
                ? "No enviado"
                : formatMessageTime(
                    message.createdAt
                  )}
          </AppText>

          {own &&
          !sending &&
          !failed &&
          onDelete ? (
            <AppIconButton
              iconName="delete-outline"
              accessibilityLabel="Eliminar mensaje"
              size={28}
              iconSize={16}
              disabled={
                deleting
              }
              onPress={
                onDelete
              }
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

export default memo(
  MessageBubble
);
