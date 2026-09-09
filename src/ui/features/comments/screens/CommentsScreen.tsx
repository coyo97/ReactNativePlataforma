import React, {
  useState,
} from "react";

import {
  Alert,
  View,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import getEnvVariables from "../../../../config/configEnvs";

import type {
  Comment,
} from "../../../../types/comment";

import {
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppIconButton,
} from "../../../shared/atoms";

import {
  ScreenHeader,
} from "../../../shared/molecules";

import {
  useCommentsFeed,
} from "../hooks/useCommentsFeed";

import CommentFormModal from "../components/commentFormModal/CommentFormModal";

import CommentsList from "../components/commentsList/CommentsList";

export default function CommentsScreen() {
  const router =
    useRouter();

  const params =
    useLocalSearchParams<{
      publicationId?: string;
      publicationTitle?: string;
    }>();

  const { theme } =
    useAppTheme();

  const {
    HOST,
  } = getEnvVariables();

  const currentUserId =
    useAuthStore(
      (state) =>
        state.userId
    );

  const publicationId =
    typeof params.publicationId ===
    "string"
      ? params.publicationId
      : "";

  const publicationTitle =
    typeof params.publicationTitle ===
    "string"
      ? params.publicationTitle
      : "";

  const [
    createVisible,
    setCreateVisible,
  ] = useState(false);

  const [
    editingComment,
    setEditingComment,
  ] =
    useState<Comment | null>(
      null
    );

  const commentsFeed =
    useCommentsFeed(
      publicationId
    );

  const closeForm = () => {
    setCreateVisible(false);
    setEditingComment(null);
  };

  const askDelete = (
    comment: Comment
  ) => {
    Alert.alert(
      "Eliminar comentario",

      "¿Seguro que quieres eliminar este comentario? Esta acción no se puede deshacer.",

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Eliminar",
          style: "destructive",

          onPress: async () => {
            try {
              await commentsFeed.removeComment(
                comment._id
              );
            } catch (
              error: any
            ) {
              Alert.alert(
                "No se pudo eliminar",

                error?.message ||
                  "No fue posible eliminar el comentario."
              );
            }
          },
        },
      ]
    );
  };

  if (!publicationId) {
    return (
      <View
        style={{
          flex: 1,

          backgroundColor:
            theme.colors.surface.screen,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingTop:
            theme.spacing
              .screenPaddingVertical,
        }}
      >
        <ScreenHeader
          title="Comentarios"
          description="No se recibió el identificador de la publicación."
        />
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,

        backgroundColor:
          theme.colors.surface.screen,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",

          gap:
            theme.spacing.sm,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingTop:
            theme.spacing
              .screenPaddingVertical,

          paddingBottom:
            theme.spacing.sm,
        }}
      >
        <AppIconButton
          iconName="arrow-back"
          accessibilityLabel="Volver"
          onPress={() => {
            router.back();
          }}
        />

        <View
          style={{
            flex: 1,
          }}
        >
          <ScreenHeader
            title="Comentarios"
            description={
              publicationTitle ||
              "Comentarios de la publicación"
            }
          />
        </View>
      </View>

      <CommentsList
        comments={
          commentsFeed.comments
        }

        currentUserId={
          currentUserId
        }

        avatarBaseUrl={HOST}

        isLoading={
          commentsFeed.isLoading
        }

        isError={
          commentsFeed.isError
        }

        errorMessage={
          (
            commentsFeed.error as any
          )?.message
        }

        isRefreshing={
          commentsFeed.isRefreshing
        }

        editingCommentId={
          commentsFeed
            .editingCommentId
        }

        deletingCommentId={
          commentsFeed
            .deletingCommentId
        }

        onRefresh={
          commentsFeed.refresh
        }

        onAdd={() => {
          setCreateVisible(
            true
          );
        }}

        onEdit={(
          comment
        ) => {
          setEditingComment(
            comment
          );
        }}

        onDelete={
          askDelete
        }
      />

      <CommentFormModal
        visible={
          createVisible ||
          Boolean(
            editingComment
          )
        }

        mode={
          editingComment
            ? "edit"
            : "create"
        }

        initialContent={
          editingComment
            ?.content || ""
        }

        submitting={
          editingComment
            ? commentsFeed.editing
            : commentsFeed.creating
        }

        onClose={
          closeForm
        }

        onSubmit={async (
          content
        ) => {
          if (
            editingComment
          ) {
            await commentsFeed.editComment(
              editingComment._id,
              content
            );
          } else {
            await commentsFeed.createComment(
              content
            );
          }

          closeForm();
        }}
      />
    </View>
  );
}
