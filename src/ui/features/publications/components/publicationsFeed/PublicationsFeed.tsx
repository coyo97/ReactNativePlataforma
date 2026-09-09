import React, {
  type ReactNode,
} from "react";

import {
  FlatList,
  View,
} from "react-native";

import type {
  Publication,
} from "../../../../../types/publication";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  Loader,
} from "../../../../shared/atoms";

import {
  EmptyState,
  ErrorState,
  SearchInput,
} from "../../../../shared/molecules";

import PublicationCard from "../publicationCard/PublicationCard";

type PublicationsFeedProps = {
  baseUrl: string;

  publications:
    Publication[];

  searchValue: string;

  onSearchChange: (
    value: string
  ) => void;

  onSearchSubmit?: (
    value: string
  ) => void;

  onSearchClear?: () => void;

  searchLoading?: boolean;

  isLoading?: boolean;
  isError?: boolean;

  errorMessage?: string;

  isRefreshing?: boolean;
  isLoadingMore?: boolean;

  hasMore?: boolean;

  onRefresh?: () => void;
  onLoadMore?: () => void;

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

  likingPublicationId?:
    string | null;

  deletingPublicationId?:
    string | null;

  careerMap?:
    Record<string, string>;

  headerContent?:
    ReactNode;

  emptyTitle?: string;
  emptyDescription?: string;
};

export default function PublicationsFeed({
  baseUrl,

  publications,

  searchValue,

  onSearchChange,
  onSearchSubmit,
  onSearchClear,

  searchLoading = false,

  isLoading = false,
  isError = false,

  errorMessage,

  isRefreshing = false,
  isLoadingMore = false,

  hasMore = false,

  onRefresh,
  onLoadMore,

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

  likingPublicationId,
  deletingPublicationId,

  careerMap = {},

  headerContent,

  emptyTitle =
    "Aún no hay publicaciones",

  emptyDescription =
    "Las publicaciones nuevas aparecerán aquí.",
}: PublicationsFeedProps) {
  const { theme } =
    useAppTheme();

  const renderHeader = () => (
    <View
      style={{
        gap:
          theme.spacing.sectionGap,

        marginBottom:
          theme.spacing.sectionGap,

        paddingTop:
          theme.spacing
            .screenPaddingVertical,

        backgroundColor:
          theme.colors.surface
            .screen,
      }}
    >
      {headerContent}

      <SearchInput
        value={searchValue}
        onChangeText={
          onSearchChange
        }
        onSubmit={
          onSearchSubmit
        }
        onClear={
          onSearchClear
        }
        loading={
          searchLoading
        }
        placeholder="Buscar publicaciones..."
      />
    </View>
  );

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <Loader label="Cargando publicaciones..." />
      );
    }

    if (isError) {
      return (
        <ErrorState
          title="No se pudieron cargar las publicaciones"
          message={
            errorMessage ||
            "No fue posible obtener el feed."
          }
          onRetry={
            onRefresh
          }
        />
      );
    }

    return (
      <EmptyState
        title={emptyTitle}
        description={
          searchValue.trim()
            ? "No encontramos publicaciones que coincidan con la búsqueda."
            : emptyDescription
        }
        iconName="article"
      />
    );
  };

  const renderFooter = () => {
    if (isLoadingMore) {
      return (
        <View
          style={{
            paddingVertical:
              theme.spacing.xl,
          }}
        >
          <Loader
            label="Cargando más..."
            compact
          />
        </View>
      );
    }

    if (
      publications.length >
        0 &&
      !hasMore
    ) {
      return (
        <View
          style={{
            height:
              theme.spacing.xl,
          }}
        />
      );
    }

    return null;
  };

  return (
    <FlatList
      data={publications}

      keyExtractor={(
        publication
      ) => publication._id}

      style={{
        flex: 1,

        backgroundColor:
          theme.colors.surface
            .screen,
      }}

      contentContainerStyle={{
        flexGrow: 1,

        paddingHorizontal:
          theme.spacing
            .screenPaddingHorizontal,

        paddingBottom:
          theme.spacing.x4l,
      }}

      keyboardShouldPersistTaps="handled"

      showsVerticalScrollIndicator={false}

      ListHeaderComponent={
        renderHeader
      }

      ListEmptyComponent={
        renderEmpty
      }

      ListFooterComponent={
        renderFooter
      }

      ItemSeparatorComponent={() => (
        <View
          style={{
            height:
              theme.spacing.itemGap,
          }}
        />
      )}

      refreshing={
        isRefreshing
      }

      onRefresh={
        onRefresh
      }

      onEndReached={() => {
        if (
          hasMore &&
          !isLoadingMore
        ) {
          onLoadMore?.();
        }
      }}

      onEndReachedThreshold={0.35}

      renderItem={({
        item,
      }) => (
        <PublicationCard
          publication={item}
          baseUrl={baseUrl}
          publishedAt={
            item.created_at
          }
          careerMap={
            careerMap
          }
          liking={
            likingPublicationId ===
            item._id
          }
          deleting={
            deletingPublicationId ===
            item._id
          }
          canEditPublication={
            canEditPublication
          }
          canDeletePublication={
            canDeletePublication
          }
          onLike={onLike}
          onUnlike={
            onUnlike
          }
          onAuthor={
            onAuthor
          }
          onComments={
            onComments
          }
          onReport={
            onReport
          }
          onShare={onShare}
          onSave={onSave}
          onTagPress={
            onTagPress
          }
          onEdit={onEdit}
          onDelete={
            onDelete
          }
        />
      )}
    />
  );
}
