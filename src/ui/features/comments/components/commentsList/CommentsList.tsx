import React from "react";

import {
  ActivityIndicator,
  FlatList,
  View,
} from "react-native";

import type {
  Comment,
} from "../../../../../types/comment";

import {
  getCommentAuthorId,
} from "../../../../../types/comment";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppText,
} from "../../../../shared/atoms";

import {
  EmptyState,
} from "../../../../shared/molecules";

import CommentCard from "../commentCard/CommentCard";

type CommentsListProps = {
  comments: Comment[];

  currentUserId: string;

  avatarBaseUrl?: string;

  isLoading?: boolean;
  isError?: boolean;
  isRefreshing?: boolean;

  errorMessage?: string;

  editingCommentId?:
    string | null;

  deletingCommentId?:
    string | null;

  onRefresh?: () => void;

  onAdd: () => void;

  onEdit: (
    comment: Comment
  ) => void;

  onDelete: (
    comment: Comment
  ) => void;
};

export default function CommentsList({
  comments,

  currentUserId,

  avatarBaseUrl = "",

  isLoading = false,
  isError = false,
  isRefreshing = false,

  errorMessage,

  editingCommentId,
  deletingCommentId,

  onRefresh,
  onAdd,
  onEdit,
  onDelete,
}: CommentsListProps) {
  const { theme } =
    useAppTheme();

  if (
    isLoading &&
    !comments.length
  ) {
    return (
      <View
        style={{
          flex: 1,

          alignItems: "center",
          justifyContent:
            "center",

          gap:
            theme.spacing.md,
        }}
      >
        <ActivityIndicator />

        <AppText
          variant="bodySm"
          color="secondary"
        >
          Cargando comentarios...
        </AppText>
      </View>
    );
  }

  if (
    isError &&
    !comments.length
  ) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          gap:
            theme.spacing.md,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,
        }}
      >
        <AppText
          variant="h3"
          align="center"
        >
          No se pudieron cargar los comentarios
        </AppText>

        <AppText
          variant="bodySm"
          color="secondary"
          align="center"
        >
          {errorMessage ||
            "No fue posible obtener los comentarios."}
        </AppText>

        <AppButton
          label="Reintentar"
          onPress={() => {
            onRefresh?.();
          }}
        />
      </View>
    );
  }

  return (
    <FlatList
      data={comments}

      keyExtractor={(
        comment
      ) => comment._id}

      style={{
        flex: 1,
      }}

      contentContainerStyle={{
        flexGrow: 1,

        gap:
          theme.spacing.itemGap,

        paddingHorizontal:
          theme.spacing
            .screenPaddingHorizontal,

        paddingTop:
          theme.spacing.md,

        paddingBottom:
          theme.spacing.x4l,
      }}

      keyboardShouldPersistTaps="handled"

      showsVerticalScrollIndicator={false}

      refreshing={
        isRefreshing
      }

      onRefresh={
        onRefresh
      }

      ListHeaderComponent={
        <View
          style={{
            marginBottom:
              theme.spacing.md,
          }}
        >
          <AppButton
            label="Añadir comentario"
            iconName="add-comment"
            onPress={onAdd}
          />
        </View>
      }

      ListEmptyComponent={
        <EmptyState
          title="No hay comentarios"
          description="Sé la primera persona en comentar esta publicación."
          iconName="chat-bubble-outline"
          actionLabel="Añadir comentario"
          onAction={onAdd}
        />
      }

      renderItem={({
        item,
      }) => {
        const canManage =
          Boolean(
            currentUserId
          ) &&
          getCommentAuthorId(
            item
          ) ===
            currentUserId;

        return (
          <CommentCard
            comment={item}
            avatarBaseUrl={
              avatarBaseUrl
            }
            canManage={
              canManage
            }
            editing={
              editingCommentId ===
              item._id
            }
            deleting={
              deletingCommentId ===
              item._id
            }
            onEdit={() => {
              onEdit(item);
            }}
            onDelete={() => {
              onDelete(item);
            }}
          />
        );
      }}
    />
  );
}
