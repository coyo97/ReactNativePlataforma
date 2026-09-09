import React, {
  memo,
} from "react";

import {
  View,
} from "react-native";

import type {
  Comment,
} from "../../../../../types/comment";

import {
  getCommentAuthorName,
  getCommentAuthorPicture,
  isCommentAuthorDeleted,
} from "../../../../../types/comment";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppAvatar,
  AppCard,
  AppIconButton,
  AppText,
} from "../../../../shared/atoms";

type CommentCardProps = {
  comment: Comment;

  avatarBaseUrl?: string;

  canManage?: boolean;

  editing?: boolean;
  deleting?: boolean;

  onEdit?: () => void;
  onDelete?: () => void;
};

function resolveAvatarUrl(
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

function formatCommentDate(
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

  return date.toLocaleString(
    "es-BO",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );
}

function CommentCard({
  comment,

  avatarBaseUrl = "",

  canManage = false,

  editing = false,
  deleting = false,

  onEdit,
  onDelete,
}: CommentCardProps) {
  const { theme } =
    useAppTheme();

  const authorDeleted =
    isCommentAuthorDeleted(
      comment
    );

  const authorName =
    authorDeleted
      ? "Usuario eliminado"
      : getCommentAuthorName(
          comment
        );

  const avatarUrl =
    authorDeleted
      ? undefined
      : resolveAvatarUrl(
          avatarBaseUrl,
          getCommentAuthorPicture(
            comment
          )
        );

  return (
    <AppCard
      style={{
        flexDirection: "row",
        alignItems: "flex-start",

        gap:
          theme.spacing.md,
      }}
    >
      <AppAvatar
        name={authorName}
        uri={avatarUrl}
        size={40}
      />

      <View
        style={{
          flex: 1,

          gap:
            theme.spacing.xs,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",

            gap:
              theme.spacing.sm,
          }}
        >
          <AppText
            variant="labelMd"
            style={{
              flex: 1,
            }}
          >
            {authorName}
          </AppText>

          {canManage ? (
            <View
              style={{
                flexDirection: "row",

                gap:
                  theme.spacing.xs,
              }}
            >
              <AppIconButton
                iconName="edit"
                accessibilityLabel="Editar comentario"
                size={34}
                iconSize={18}
                disabled={
                  editing ||
                  deleting
                }
                onPress={() => {
                  onEdit?.();
                }}
              />

              <AppIconButton
                iconName="delete-outline"
                accessibilityLabel="Eliminar comentario"
                variant="danger"
                size={34}
                iconSize={18}
                disabled={
                  editing ||
                  deleting
                }
                onPress={() => {
                  onDelete?.();
                }}
              />
            </View>
          ) : null}
        </View>

        <AppText
          variant="bodyMd"
          style={{
            lineHeight: 21,
          }}
        >
          {comment.content}
        </AppText>

        <AppText
          variant="captionMd"
          color="secondary"
        >
          {formatCommentDate(
            comment.created_at
          )}
        </AppText>
      </View>
    </AppCard>
  );
}

export default memo(
  CommentCard
);
