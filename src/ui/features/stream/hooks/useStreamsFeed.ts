import {
  useMemo,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createStream,
  joinStream,
  likeStream,
  listAllStreams,
  listEndedStreams,
  listLiveStreams,
  unlikeStream,
} from "../../../../async/services/streamService";

import type {
  CreateStreamInput,
  Stream,
  StreamSection,
} from "../../../../types/stream";

import {
  getStreamOwnerId,
  isEndedStream,
  isScheduledStream,
} from "../../../../types/stream";

import {
  streamKeys,
} from "../streamQueryKeys";

function loadStreams(
  section:
    StreamSection
): Promise<Stream[]> {
  if (
    section === "live"
  ) {
    return listLiveStreams();
  }

  if (
    section === "ended"
  ) {
    return listEndedStreams();
  }

  return listAllStreams();
}

function filterStreams(
  streams: Stream[],
  section:
    StreamSection,
  currentUserId: string
): Stream[] {
  const now =
    Date.now();

  const filtered =
    streams.filter(
      (stream) => {
        if (
          section ===
          "live"
        ) {
          return Boolean(
            stream.active
          );
        }

        if (
          section ===
          "scheduled"
        ) {
          return isScheduledStream(
            stream,
            now
          );
        }

        if (
          section ===
          "ended"
        ) {
          return isEndedStream(
            stream
          );
        }

        return (
          Boolean(
            currentUserId
          ) &&
          getStreamOwnerId(
            stream
          ) ===
            currentUserId
        );
      }
    );

  return filtered.sort(
    (
      first,
      second
    ) => {
      const firstDate =
        first.scheduledAt ||
        first.createdAt;

      const secondDate =
        second.scheduledAt ||
        second.createdAt;

      return (
        new Date(
          secondDate
        ).getTime() -
        new Date(
          firstDate
        ).getTime()
      );
    }
  );
}

export function useStreamsFeed(
  section:
    StreamSection,
  currentUserId: string
) {
  const queryClient =
    useQueryClient();

  const streamsQuery =
    useQuery({
      queryKey:
        streamKeys.list(
          section
        ),

      queryFn: () =>
        loadStreams(
          section
        ),

      staleTime:
        20_000,

      refetchInterval:
        section === "live"
          ? 15_000
          : false,

      refetchOnReconnect:
        true,
    });

  const streams =
    useMemo(
      () =>
        filterStreams(
          streamsQuery.data ??
            [],
          section,
          currentUserId
        ),
      [
        streamsQuery.data,
        section,
        currentUserId,
      ]
    );

  const createMutation =
    useMutation({
      mutationFn: (
        input:
          CreateStreamInput
      ) =>
        createStream(input),

      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey:
            streamKeys.all,
        });
      },
    });

  const joinMutation =
    useMutation({
      mutationFn: ({
        streamId,
        accessCode,
      }: {
        streamId: string;
        accessCode?: string;
      }) =>
        joinStream(
          streamId,
          accessCode
        ),
    });

  const likeMutation =
    useMutation({
      mutationFn: ({
        streamId,
        liked,
      }: {
        streamId: string;
        liked: boolean;
      }) =>
        liked
          ? unlikeStream(
              streamId
            )
          : likeStream(
              streamId
            ),

      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey:
            streamKeys.all,
        });
      },
    });

  return {
    streams,

    isLoading:
      streamsQuery.isLoading,

    isError:
      streamsQuery.isError,

    error:
      streamsQuery.error,

    isRefreshing:
      streamsQuery.isRefetching,

    refresh: () => {
      void streamsQuery.refetch();
    },

    create:
      createMutation
        .mutateAsync,

    creating:
      createMutation
        .isPending,

    join:
      joinMutation
        .mutateAsync,

    joining:
      joinMutation
        .isPending,

    toggleLike:
      likeMutation
        .mutateAsync,

    liking:
      likeMutation
        .isPending,
  };
}
