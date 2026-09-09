import React, {
  memo,
  useMemo,
  useState,
} from "react";

import {
  Pressable,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  Publication,
} from "../../../../../types/publication";

import {
  getPublicationAuthorId,
  getPublicationAuthorName,
  getPublicationAuthorPicture,
  getPublicationCareerNames,
  isPublicationAuthorDeleted,
  isPublicationLikedBy,
} from "../../../../../types/publication";

import {
  useAuthStore,
} from "../../../../../utils/auth/session";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppAvatar,
  AppCard,
  AppIconButton,
  AppText,
} from "../../../../shared/atoms";

import {
  ActionMenu,
  TagList,
  type ActionMenuItem,
} from "../../../../shared/molecules";

import PublicationFile from "../publicationFile/PublicationFile";

type PublicationCardProps = {
  publication: Publication;

  baseUrl: string;

  publishedAt?:
    string | Date;

  careerMap?:
    Record<string, string>;

  onLike: (
    publicationId: string
  ) => void;

  onUnlike: (
    publicationId: string
  ) => void;

  onAuthor: (
    authorId: string,
    username: string
  ) => void;

  onComments: (
    publication: Publication
  ) => void;

  onReport: (
    publication: Publication
  ) => void;

  onShare?: (
    publication: Publication
  ) => void;

  onSave?: (
    publication: Publication
  ) => void;

  onTagPress?: (
    tag: string
  ) => void;

  onEdit?: (
    publication: Publication
  ) => void;

  onDelete?: (
    publication: Publication
  ) => void;

  canEditPublication?: boolean;
  canDeletePublication?: boolean;

  liking?: boolean;
  deleting?: boolean;
};

function resolveResourceUrl(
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

function formatPublicationDate(
  value?: string | Date
): string {
  if (!value) {
    return "";
  }

  const date =
    value instanceof Date
      ? value
      : new Date(value);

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

type CardActionProps = {
  icon:
    | "favorite"
    | "favorite-border"
    | "chat-bubble-outline"
    | "share";

  label: string;

  active?: boolean;
  disabled?: boolean;

  onPress: () => void;
};

function CardAction({
  icon,
  label,

  active = false,
  disabled = false,

  onPress,
}: CardActionProps) {
  const { theme } =
    useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        label
      }
      disabled={disabled}
      onPress={onPress}
      style={({
        pressed,
      }) => ({
        flex: 1,

        minHeight: 42,

        flexDirection: "row",
        alignItems: "center",
        justifyContent:
          "center",

        gap:
          theme.spacing.xs,

        borderRadius:
          theme.radius.md,

        backgroundColor:
          pressed
            ? theme.colors
                .surface
                .subtle
            : "transparent",

        opacity:
          disabled
            ? 0.45
            : 1,
      })}
    >
      <MaterialIcons
        name={icon}
        size={21}
        color={
          active
            ? theme.colors.feedback
                .error
            : theme.colors.text
                .secondary
        }
      />

      <AppText
        variant="labelSm"
        style={{
          color: active
            ? theme.colors
                .feedback.error
            : theme.colors.text
                .secondary,
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

function PublicationCard({
  publication,

  baseUrl,

  publishedAt,

  careerMap = {},

  onLike,
  onUnlike,
  onAuthor,
  onComments,
  onReport,

  onShare,
  onSave,
  onTagPress,

  onEdit,
  onDelete,

  canEditPublication = false,
  canDeletePublication = false,

  liking = false,
  deleting = false,
}: PublicationCardProps) {
  const { theme } =
    useAppTheme();

  const userId =
    useAuthStore(
      (state) =>
        state.userId
    );

  const [
    menuVisible,
    setMenuVisible,
  ] = useState(false);

  const authorId =
    getPublicationAuthorId(
      publication
    );

  const originalAuthorName =
    getPublicationAuthorName(
      publication
    );

  const authorDeleted =
    isPublicationAuthorDeleted(
      publication
    );

  const authorName =
    authorDeleted
      ? "Usuario eliminado"
      : originalAuthorName;

  const authorPicture =
    authorDeleted
      ? undefined
      : resolveResourceUrl(
          baseUrl,
          getPublicationAuthorPicture(
            publication
          )
        );

  const careerNames =
    useMemo(
      () =>
        getPublicationCareerNames(
          publication,
          careerMap
        ),
      [
        publication,
        careerMap,
      ]
    );

  const isOwner =
    publication.isOwner ??
    Boolean(
      userId &&
        authorId === userId
    );

  const liked =
    isPublicationLikedBy(
      publication,
      userId
    );

  const effectiveCanEdit =
    isOwner &&
    canEditPublication &&
    Boolean(onEdit);

  const effectiveCanDelete =
    isOwner &&
    canDeletePublication &&
    Boolean(onDelete);

  const likesCount =
    publication.likes
      ?.length ?? 0;

  const commentsCount =
    publication
      .commentsCount ?? 0;

  const menuItems =
    useMemo<
      ActionMenuItem[]
    >(
      () => [
        {
          key: "edit",
          label:
            "Editar publicación",
          iconName: "edit",
          hidden:
            !effectiveCanEdit,
          onPress: () =>
            onEdit?.(
              publication
            ),
        },
        {
          key: "delete",
          label:
            deleting
              ? "Eliminando..."
              : "Eliminar publicación",
          iconName: "delete-outline",
          variant: "danger",
          hidden:
            !effectiveCanDelete,
          disabled: deleting,
          onPress: () =>
            onDelete?.(
              publication
            ),
        },
        {
          key: "save",
          label:
            "Guardar publicación",
          iconName:
            "bookmark-border",
          hidden:
            !onSave,
          onPress: () =>
            onSave?.(
              publication
            ),
        },
        {
          key: "share",
          label:
            "Compartir publicación",
          iconName: "share",
          hidden:
            !onShare,
          onPress: () =>
            onShare?.(
              publication
            ),
        },
        {
          key: "report",
          label:
            "Reportar publicación",
          iconName:
            "flag-outlined",
          variant: "danger",
          hidden:
            !onReport ||
            isOwner,
          onPress: () =>
            onReport(
              publication
            ),
        },
      ],
      [
        publication,
        effectiveCanEdit,
        effectiveCanDelete,
        deleting,
        isOwner,
        onEdit,
        onDelete,
        onSave,
        onShare,
        onReport,
      ]
    );

  const hasMenuItems =
    menuItems.some(
      (item) =>
        !item.hidden
    );

  const handleAuthor = () => {
    if (
      authorDeleted ||
      !authorId
    ) {
      return;
    }

    onAuthor(
      authorId,
      originalAuthorName
    );
  };

  const handleLike = () => {
    if (liking) {
      return;
    }

    if (liked) {
      onUnlike(
        publication._id
      );
    } else {
      onLike(
        publication._id
      );
    }
  };

  return (
    <>
      <AppCard
        variant="elevated"
        style={{
          gap:
            theme.spacing.md,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems:
              "flex-start",

            gap:
              theme.spacing.md,
          }}
        >
          <AppAvatar
            name={authorName}
            uri={authorPicture}
            disabled={
              authorDeleted
            }
            onPress={
              authorDeleted
                ? undefined
                : handleAuthor
            }
          />

          <Pressable
            disabled={
              authorDeleted
            }
            onPress={
              handleAuthor
            }
            style={{
              flex: 1,

              gap:
                theme.spacing.xs,
            }}
          >
            <AppText
              variant="labelMd"
            >
              {authorName}
            </AppText>

            {careerNames.length >
            0 ? (
              <AppText
                variant="captionMd"
                color="secondary"
                numberOfLines={2}
              >
                {careerNames.join(
                  " · "
                )}
              </AppText>
            ) : null}

            <AppText
              variant="captionSm"
              color="muted"
            >
              {formatPublicationDate(
                publishedAt ||
                  publication.created_at
              )}
            </AppText>
          </Pressable>

          {hasMenuItems ? (
            <AppIconButton
              iconName="more-vert"
              accessibilityLabel="Más opciones de publicación"
              disabled={deleting}
              onPress={() => {
                setMenuVisible(
                  true
                );
              }}
            />
          ) : null}
        </View>

        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <AppText variant="h3">
            {publication.title}
          </AppText>

          <AppText
            variant="bodyMd"
            style={{
              lineHeight: 22,
            }}
          >
            {publication.content}
          </AppText>
        </View>

        <TagList
          tags={
            publication.tags ??
            []
          }
          onTagPress={
            onTagPress
          }
        />

        <PublicationFile
          publication={
            publication
          }
          baseUrl={baseUrl}
        />

        <View
          style={{
            height: 1,

            backgroundColor:
              theme.colors.divider,
          }}
        />

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <CardAction
            icon={
              liked
                ? "favorite"
                : "favorite-border"
            }
            label={
              likesCount > 0
                ? String(
                    likesCount
                  )
                : "Me gusta"
            }
            active={liked}
            disabled={liking}
            onPress={
              handleLike
            }
          />

          <CardAction
            icon="chat-bubble-outline"
            label={
              commentsCount > 0
                ? String(
                    commentsCount
                  )
                : "Comentar"
            }
            onPress={() =>
              onComments(
                publication
              )
            }
          />

          {onShare ? (
            <CardAction
              icon="share"
              label="Compartir"
              onPress={() =>
                onShare(
                  publication
                )
              }
            />
          ) : null}
        </View>
      </AppCard>

      <ActionMenu
        visible={
          menuVisible
        }
        title="Publicación"
        items={menuItems}
        onClose={() => {
          setMenuVisible(
            false
          );
        }}
      />
    </>
  );
}

export default memo(
  PublicationCard
);
