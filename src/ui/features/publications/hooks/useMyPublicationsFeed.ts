import {
  useMemo,
} from "react";

import {
  useInfiniteQuery,
} from "@tanstack/react-query";

import {
  listMyPublications,
} from "../../../../async/services/publicationService";

import type {
  Publication,
  PublicationListResponse,
} from "../../../../types/publication";

type UseMyPublicationsFeedParams = {
  enabled?: boolean;
  limit?: number;
};

function resolveNextPage(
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

  return lastPage
    .publications.length >=
    limit
      ? currentPage + 1
      : undefined;
}

function mergePublications(
  pages:
    PublicationListResponse[]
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

  return Array.from(
    publicationMap.values()
  );
}

export function useMyPublicationsFeed({
  enabled = true,
  limit = 10,
}: UseMyPublicationsFeedParams = {}) {
  const query =
    useInfiniteQuery({
      queryKey: [
        "publications",
        "mine",
        limit,
      ],

      enabled,

      initialPageParam: 1,

      queryFn: ({
        pageParam,
      }) =>
        listMyPublications({
          page: pageParam,
          limit,
        }),

      getNextPageParam: (
        lastPage,
        allPages
      ) =>
        resolveNextPage(
          lastPage,
          allPages.length,
          limit
        ),

      staleTime: 30_000,
    });

  const publications =
    useMemo(
      () =>
        mergePublications(
          query.data?.pages ??
            []
        ),

      [query.data?.pages]
    );

  const loadMore = () => {
    if (
      !query.hasNextPage ||
      query.isFetchingNextPage
    ) {
      return;
    }

    void query.fetchNextPage();
  };

  const refresh = () => {
    void query.refetch();
  };

  return {
    publications,

    error: query.error,

    isLoading:
      query.isLoading,

    isError:
      query.isError,

    isRefreshing:
      query.isRefetching &&
      !query.isFetchingNextPage,

    isLoadingMore:
      query.isFetchingNextPage,

    hasMore:
      Boolean(
        query.hasNextPage
      ),

    loadMore,
    refresh,

    query,
  };
}
