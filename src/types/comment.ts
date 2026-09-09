export interface CommentAuthorProfile {
  profilePicture?: string;
}

export interface CommentAuthor {
  _id: string;
  username: string;
  status?: string;
  profile?: CommentAuthorProfile;
}

export type CommentAuthorReference =
  | string
  | CommentAuthor;

export interface Comment {
  _id: string;
  content: string;

  author: CommentAuthorReference;

  publication: string;

  created_at: string;
  updated_at?: string;
}

export function getCommentAuthorId(
  comment: Comment
): string {
  if (
    typeof comment.author ===
    "string"
  ) {
    return comment.author;
  }

  return comment.author?._id || "";
}

export function getCommentAuthorName(
  comment: Comment
): string {
  if (
    typeof comment.author ===
    "string"
  ) {
    return "Usuario";
  }

  return (
    comment.author?.username ||
    "Usuario"
  );
}

export function getCommentAuthorPicture(
  comment: Comment
): string | undefined {
  if (
    typeof comment.author ===
    "string"
  ) {
    return undefined;
  }

  return comment.author
    ?.profile?.profilePicture;
}

export function isCommentAuthorDeleted(
  comment: Comment
): boolean {
  if (
    typeof comment.author ===
    "string"
  ) {
    return false;
  }

  const status =
    comment.author?.status
      ?.trim()
      .toLowerCase();

  return [
    "deleted",
    "eliminado",
    "deactivated",
    "desactivado",
    "blacklisted",
    "bloqueado",
  ].includes(status || "");
}
