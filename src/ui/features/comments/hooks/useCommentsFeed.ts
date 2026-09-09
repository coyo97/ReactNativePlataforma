import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createComment,
  deleteComment,
  listComments,
  updateComment,
} from "../../../../async/services/commentService";

import {
  useAuthStore,
} from "../../../../utils/auth/session";

import type {
  Comment,
} from "../../../../types/comment";

import {
  patchPublicationInCache,
} from "../../publications/utils/publicationCache";

type EditCommentVariables = {
  commentId: string;
  content: string;
};

type DeleteCommentVariables = {
  commentId: string;
};

export function useCommentsFeed(
  publicationId: string
) {
  const queryClient =
    useQueryClient();

  const userId =
    useAuthStore(
      (state) =>
        state.userId
    );

  const username =
    useAuthStore(
      (state) =>
        state.username
    );

  const commentsQuery =
    useQuery({
      queryKey: [
        "comments",
        publicationId,
      ],

      queryFn: () =>
        listComments(
          publicationId
        ),

      enabled:
        Boolean(
          publicationId
        ),

      staleTime: 15_000,
    });

  const createMutation =
    useMutation({
      mutationFn: (
        content: string
      ) =>
        createComment(
          publicationId,
          content
        ),

      onMutate: async (
        content
      ) => {
        await queryClient.cancelQueries({
          queryKey: [
            "comments",
            publicationId,
          ],
        });

        const previousComments =
          queryClient.getQueryData<
            Comment[]
          >([
            "comments",
            publicationId,
          ]);

        const publicationSnapshots =
          queryClient.getQueriesData({
            queryKey: [
              "publications",
            ],
          });

        const temporaryId =
          `temporary-${Date.now()}`;

        const temporaryComment:
          Comment = {
            _id: temporaryId,

            content:
              content.trim(),

            publication:
              publicationId,

            author: {
              _id: userId,
              username:
                username ||
                "Usuario",
            },

            created_at:
              new Date()
                .toISOString(),
          };

        queryClient.setQueryData<
          Comment[]
        >(
          [
            "comments",
            publicationId,
          ],
          (
            current = []
          ) => [
            ...current,
            temporaryComment,
          ]
        );

        patchPublicationInCache(
          queryClient,
          publicationId,
          (publication) => ({
            ...publication,

            commentsCount:
              (
                publication
                  .commentsCount ??
                0
              ) + 1,
          })
        );

        return {
          previousComments,
          publicationSnapshots,
          temporaryId,
        };
      },

      onSuccess: (
        createdComment,
        _content,
        context
      ) => {
        queryClient.setQueryData<
          Comment[]
        >(
          [
            "comments",
            publicationId,
          ],

          (
            current = []
          ) =>
            current.map(
              (comment) =>
                comment._id ===
                context?.temporaryId
                  ? createdComment
                  : comment
            )
        );
      },

      onError: (
        _error,
        _content,
        context
      ) => {
        queryClient.setQueryData(
          [
            "comments",
            publicationId,
          ],

          context?.previousComments ??
            []
        );

        for (
          const [
            queryKey,
            data,
          ] of
          context
            ?.publicationSnapshots ??
          []
        ) {
          queryClient.setQueryData(
            queryKey,
            data
          );
        }
      },

      onSettled: () => {
        void queryClient.invalidateQueries({
          queryKey: [
            "comments",
            publicationId,
          ],
        });
      },
    });

  const editMutation =
    useMutation({
      mutationFn: ({
        commentId,
        content,
      }: EditCommentVariables) =>
        updateComment(
          commentId,
          content
        ),

      onMutate: async ({
        commentId,
        content,
      }) => {
        await queryClient.cancelQueries({
          queryKey: [
            "comments",
            publicationId,
          ],
        });

        const previousComments =
          queryClient.getQueryData<
            Comment[]
          >([
            "comments",
            publicationId,
          ]);

        queryClient.setQueryData<
          Comment[]
        >(
          [
            "comments",
            publicationId,
          ],

          (
            current = []
          ) =>
            current.map(
              (comment) =>
                comment._id ===
                commentId
                  ? {
                      ...comment,
                      content:
                        content.trim(),
                    }
                  : comment
            )
        );

        return {
          previousComments,
        };
      },

      onSuccess: (
        updatedComment
      ) => {
        queryClient.setQueryData<
          Comment[]
        >(
          [
            "comments",
            publicationId,
          ],

          (
            current = []
          ) =>
            current.map(
              (comment) =>
                comment._id ===
                updatedComment._id
                  ? updatedComment
                  : comment
            )
        );
      },

      onError: (
        _error,
        _variables,
        context
      ) => {
        queryClient.setQueryData(
          [
            "comments",
            publicationId,
          ],

          context?.previousComments ??
            []
        );
      },

      onSettled: () => {
        void queryClient.invalidateQueries({
          queryKey: [
            "comments",
            publicationId,
          ],
        });
      },
    });

  const deleteMutation =
    useMutation({
      mutationFn: ({
        commentId,
      }: DeleteCommentVariables) =>
        deleteComment(
          commentId
        ),

      onMutate: async ({
        commentId,
      }) => {
        await queryClient.cancelQueries({
          queryKey: [
            "comments",
            publicationId,
          ],
        });

        const previousComments =
          queryClient.getQueryData<
            Comment[]
          >([
            "comments",
            publicationId,
          ]);

        const publicationSnapshots =
          queryClient.getQueriesData({
            queryKey: [
              "publications",
            ],
          });

        queryClient.setQueryData<
          Comment[]
        >(
          [
            "comments",
            publicationId,
          ],

          (
            current = []
          ) =>
            current.filter(
              (comment) =>
                comment._id !==
                commentId
            )
        );

        patchPublicationInCache(
          queryClient,
          publicationId,
          (publication) => ({
            ...publication,

            commentsCount:
              Math.max(
                0,
                (
                  publication
                    .commentsCount ??
                  0
                ) - 1
              ),
          })
        );

        return {
          previousComments,
          publicationSnapshots,
        };
      },

      onError: (
        _error,
        _variables,
        context
      ) => {
        queryClient.setQueryData(
          [
            "comments",
            publicationId,
          ],

          context?.previousComments ??
            []
        );

        for (
          const [
            queryKey,
            data,
          ] of
          context
            ?.publicationSnapshots ??
          []
        ) {
          queryClient.setQueryData(
            queryKey,
            data
          );
        }
      },

      onSettled: () => {
        void queryClient.invalidateQueries({
          queryKey: [
            "comments",
            publicationId,
          ],
        });
      },
    });

  const refresh = () => {
    void commentsQuery.refetch();
  };

  return {
    comments:
      commentsQuery.data ??
      [],

    error:
      commentsQuery.error,

    isLoading:
      commentsQuery.isLoading,

    isError:
      commentsQuery.isError,

    isRefreshing:
      commentsQuery.isRefetching,

    refresh,

    createComment:
      createMutation
        .mutateAsync,

    editComment: (
      commentId: string,
      content: string
    ) =>
      editMutation.mutateAsync({
        commentId,
        content,
      }),

    removeComment: (
      commentId: string
    ) =>
      deleteMutation.mutateAsync({
        commentId,
      }),

    creating:
      createMutation.isPending,

    editing:
      editMutation.isPending,

    deleting:
      deleteMutation.isPending,

    editingCommentId:
      editMutation.isPending
        ? editMutation
            .variables
            ?.commentId
        : null,

    deletingCommentId:
      deleteMutation.isPending
        ? deleteMutation
            .variables
            ?.commentId
        : null,
  };
}
