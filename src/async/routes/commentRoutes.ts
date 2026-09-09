export const COMMENTS =
  "/comments";

export const COMMENT_BY_ID = (
  commentId: string
): string =>
  `${COMMENTS}/${commentId}`;

export const PUBLICATION_COMMENTS = (
  publicationId: string
): string =>
  `/publications/${publicationId}/comments`;
