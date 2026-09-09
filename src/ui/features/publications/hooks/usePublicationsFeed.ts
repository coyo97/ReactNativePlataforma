import {
  useMemo,
} from "react";

import {
  useInfiniteQuery,
} from "@tanstack/react-query";

import {
  fetchPublications,
} from "../../../../async/services/publicationService";

import * as Routes from "../../../../async/routes/publicationRoutes";

import type {
  Publication,
  PublicationFeedFilter,
  PublicationListResponse,
} from "../../../../types/publication";

export type UsePublicationsFeedParams = {
  filter?:
    PublicationFeedFilter;

  careerId?: string;

  query?: string;
  tag?: string;

  limit?: number;

  enabled?: boolean;
};

function resolveFeedPath({
  filter,
  careerId,
  query,
}: {
  filter:
    PublicationFeedFilter;

  careerId?: string;
  query?: string;
}): string {
  if (
    query?.trim()
  ) {
    return Routes
      .PUBLICATIONS_SEARCH;
  }

  if (
    filter ===
    "mostLiked"
  ) {
    return Routes
      .PUBLICATIONS_MOST_LIKED;
  }

  if (
    filter ===
    "mostCommented"
  ) {
    return Routes
      .PUBLICATIONS_MOST_COMMENTED;
  }

  if (
    filter === "career" &&
    careerId
  ) {
    return Routes
      .PUBLICATIONS_BY_CAREER(
        careerId
      );
  }

  return Routes.PUBLICATIONS;
}

function getNextPage(
  lastPage:
    PublicationListResponse,

  currentPage: number,

  limit: number
): number | undefined {
  const pagination =
    lastPage.pagination;

  if (
    typeof pagination
      ?.hasNextPage ===
    "boolean"
  ) {
    return pagination
      .hasNextPage
      ? currentPage + 1
      : undefined;
  }

  const page =
    pagination?.page ??
    currentPage;

  const totalPages =
    pagination?.totalPages ??
    pagination?.pages;

  if (
    typeof totalPages ===
    "number"
  ) {
    return page < totalPages
      ? page + 1
      : undefined;
  }

  /*
   * Compatibilidad con endpoints que
   * todavía no devuelven pagination.
   */
  return lastPage
    .publications.length >=
    limit
      ? currentPage + 1
      : undefined;
}

function mergePublications(
  pages:
    PublicationListResponse[],
  filter:
    PublicationFeedFilter
): Publication[] {
  const publicationMap =
    new Map<
      string,
      Publication
    >();

  for (
    const page of pages
  ) {
    for (
      const publication of
      page.publications
    ) {
      publicationMap.set(
        publication._id,
        publication
      );
    }
  }

  const publications =
    Array.from(
      publicationMap.values()
    );

  /*
   * Los endpoints deberían venir
   * ordenados desde el backend.
   * Este orden funciona como respaldo.
   */
  if (
    filter ===
    "mostLiked"
  ) {
    publications.sort(
      (
        publicationA,
        publicationB
      ) =>
        (
          publicationB.likes
            ?.length ?? 0
        ) -
        (
          publicationA.likes
            ?.length ?? 0
        )
    );
  }

  if (
    filter ===
    "mostCommented"
  ) {
    publications.sort(
      (
        publicationA,
        publicationB
      ) =>
        (
          publicationB
            .commentsCount ?? 0
        ) -
        (
          publicationA
            .commentsCount ?? 0
        )
    );
  }

  return publications;
}

export function usePublicationsFeed({
  filter = "mostRecent",

  careerId,

  query = "",
  tag = "",

  limit = 10,

  enabled = true,
}: UsePublicationsFeedParams = {}) {
  const normalizedQuery =
    query.trim();

  const normalizedTag =
    tag.trim();

  const path = useMemo(
    () =>
      resolveFeedPath({
        filter,
        careerId,
        query:
          normalizedQuery,
      }),

    [
      filter,
      careerId,
      normalizedQuery,
    ]
  );

  const feedQuery =
    useInfiniteQuery({
      queryKey: [
        "publications",
        "feed",

        filter,

        careerId || null,

        normalizedQuery ||
          null,

        normalizedTag ||
          null,

        limit,
      ],

      enabled:
        enabled &&
        (
          filter !==
            "career" ||
          Boolean(careerId)
        ),

      initialPageParam: 1,

      queryFn: ({
        pageParam,
      }) =>
        fetchPublications(
          path,

          {
            page:
              pageParam,

            limit,

            query:
              normalizedQuery ||
              undefined,

            tag:
              normalizedTag ||
              undefined,
          }
        ),

      getNextPageParam: (
        lastPage,
        allPages
      ) =>
        getNextPage(
          lastPage,

          allPages.length,

          limit
        ),

      staleTime:
        30_000,
    });

  const publications =
    useMemo(
      () =>
        mergePublications(
          feedQuery.data
            ?.pages ?? [],

          filter
        ),

      [
        feedQuery.data
          ?.pages,

        filter,
      ]
    );

  const loadMore = () => {
    if (
      !feedQuery
        .hasNextPage ||
      feedQuery
        .isFetchingNextPage
    ) {
      return;
    }

    void feedQuery
      .fetchNextPage();
  };

  const refresh = () => {
    void feedQuery.refetch();
  };

  return {
    publications,

    error:
      feedQuery.error,

    isLoading:
      feedQuery.isLoading,

    isError:
      feedQuery.isError,

    isRefreshing:
      feedQuery
        .isRefetching &&
      !feedQuery
        .isFetchingNextPage,

    isLoadingMore:
      feedQuery
        .isFetchingNextPage,

    hasMore:
      Boolean(
        feedQuery.hasNextPage
      ),

    loadMore,
    refresh,

    refetch:
      feedQuery.refetch,

    query:
      feedQuery,
  };
}
