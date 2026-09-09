import {
  del,
  get,
  post,
  put,
} from "../api";

import getEnvVariables from "../../config/configEnvs";

import {
  COMMENT_BY_ID,
  PUBLICATION_COMMENTS,
} from "../routes/commentRoutes";

import type {
  Comment,
} from "../../types/comment";

const {
  HOST,
  SERVICE,
} = getEnvVariables();

const url = (
  path: string
): string =>
  `${HOST}${SERVICE}${path}`;

type CommentsResponse = {
  comments?: Comment[];
};

type CommentResponse =
  | Comment
  | {
      comment?: Comment;
    };

function normalizeComment(
  response: CommentResponse
): Comment {
  if (
    "comment" in response &&
    response.comment
  ) {
    return response.comment;
  }

  return response as Comment;
}

export async function listComments(
  publicationId: string
): Promise<Comment[]> {
  const response =
    await get<CommentsResponse>(
      url(
        PUBLICATION_COMMENTS(
          publicationId
        )
      )
    );

  return response.comments ?? [];
}

export async function createComment(
  publicationId: string,
  content: string
): Promise<Comment> {
  const normalizedContent =
    content.trim();

  if (!normalizedContent) {
    throw new Error(
      "El comentario no puede estar vacío."
    );
  }

  const response =
    await post<CommentResponse>(
      url(
        PUBLICATION_COMMENTS(
          publicationId
        )
      ),
      {
        content:
          normalizedContent,
      }
    );

  return normalizeComment(
    response
  );
}

export async function updateComment(
  commentId: string,
  content: string
): Promise<Comment> {
  const normalizedContent =
    content.trim();

  if (!normalizedContent) {
    throw new Error(
      "El comentario no puede estar vacío."
    );
  }

  const response =
    await put<CommentResponse>(
      url(
        COMMENT_BY_ID(
          commentId
        )
      ),
      {
        content:
          normalizedContent,
      }
    );

  return normalizeComment(
    response
  );
}

export async function deleteComment(
  commentId: string
): Promise<void> {
  await del<void>(
    url(
      COMMENT_BY_ID(
        commentId
      )
    )
  );
}
