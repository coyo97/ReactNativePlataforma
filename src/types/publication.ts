export interface PublicationCareer {
  _id: string;
  name: string;
}
export type Career =
  PublicationCareer;

export type PublicationCareerReference =
  | string
  | PublicationCareer;

export interface PublicationAuthorProfile {
  profilePicture?: string;

  career?:
    | PublicationCareerReference
    | null;

  careers?:
    PublicationCareerReference[];
}

export interface PublicationAuthor {
  _id: string;
  username: string;

  status?: string;

  career?:
    | PublicationCareerReference
    | null;

  careers?:
    PublicationCareerReference[];

  profile?:
    PublicationAuthorProfile;
}

export type PublicationAuthorReference =
  | string
  | PublicationAuthor;

export type PublicationUserReference =
  | string
  | {
      _id: string;
      username?: string;
    };

export interface Publication {
  _id: string;

  title: string;
  content: string;

  tags?: string[];

  filePath?: string;
  fileType?: string;
  fileName?: string;

  author:
    PublicationAuthorReference;

  career?:
    | PublicationCareerReference
    | null;

  careerId?:
    | PublicationCareerReference
    | null;

  careerName?: string;

  likes?:
    PublicationUserReference[];

  commentsCount?: number;
  reportsCount?: number;

  isLikedByCurrentUser?: boolean;
  isOwner?: boolean;

  created_at: string;
  updated_at?: string;
}

export interface PublicationPagination {
  page?: number;
  limit?: number;

  total?: number;
  totalItems?: number;

  totalPages?: number;
  pages?: number;

  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}

export interface PublicationListResponse {
  publications: Publication[];
  pagination?: PublicationPagination;
}

export interface PublicationListParams {
  page?: number;
  limit?: number;

  query?: string;

  tag?: string;
  tags?: string[];

  careerId?: string;
}

export type PublicationFeedFilter =
  | "mostRecent"
  | "mostLiked"
  | "mostCommented"
  | "career";

export function getPublicationAuthorId(
  publication: Publication
): string {
  if (
    typeof publication.author ===
    "string"
  ) {
    return publication.author;
  }

  return (
    publication.author?._id ||
    ""
  );
}

export function getPublicationAuthorName(
  publication: Publication
): string {
  if (
    typeof publication.author ===
    "string"
  ) {
    return "Usuario";
  }

  return (
    publication.author?.username ||
    "Usuario"
  );
}

export function getPublicationAuthorStatus(
  publication: Publication
): string {
  if (
    typeof publication.author ===
    "string"
  ) {
    return "";
  }

  return (
    publication.author?.status
      ?.trim()
      .toLowerCase() ||
    ""
  );
}

export function isPublicationAuthorDeleted(
  publication: Publication
): boolean {
  if (
    !publication.author ||
    typeof publication.author ===
      "string"
  ) {
    return false;
  }

  const status =
    getPublicationAuthorStatus(
      publication
    );

  return [
    "deleted",
    "eliminado",
    "deactivated",
    "desactivado",
    "blacklisted",
    "bloqueado",
  ].includes(status);
}

export function getPublicationAuthorPicture(
  publication: Publication
): string | undefined {
  if (
    typeof publication.author ===
    "string"
  ) {
    return undefined;
  }

  return publication.author
    ?.profile?.profilePicture;
}

export function getPublicationLikeUserId(
  like: PublicationUserReference
): string {
  return typeof like === "string"
    ? like
    : like?._id || "";
}

export function isPublicationLikedBy(
  publication: Publication,
  userId?: string | null
): boolean {
  if (!userId) {
    return false;
  }

  if (
    typeof publication
      .isLikedByCurrentUser ===
    "boolean"
  ) {
    return publication
      .isLikedByCurrentUser;
  }

  return Boolean(
    publication.likes?.some(
      (like) =>
        getPublicationLikeUserId(
          like
        ) === userId
    )
  );
}

function getCareerReferenceName(
  reference:
    | PublicationCareerReference
    | null
    | undefined,

  careerMap:
    Record<string, string>
): string | undefined {
  if (!reference) {
    return undefined;
  }

  if (
    typeof reference ===
    "object"
  ) {
    return (
      reference.name ||
      careerMap[
        reference._id
      ]
    );
  }

  return (
    careerMap[reference] ||
    undefined
  );
}

export function getPublicationCareerNames(
  publication: Publication,
  careerMap:
    Record<string, string> = {}
): string[] {
  const names: string[] = [];

  const append = (
    value?: string
  ) => {
    const normalized =
      value?.trim();

    if (
      normalized &&
      !names.includes(
        normalized
      )
    ) {
      names.push(
        normalized
      );
    }
  };

  append(
    publication.careerName
  );

  append(
    getCareerReferenceName(
      publication.career,
      careerMap
    )
  );

  append(
    getCareerReferenceName(
      publication.careerId,
      careerMap
    )
  );

  if (
    typeof publication.author !==
    "string"
  ) {
    append(
      getCareerReferenceName(
        publication.author
          .career,
        careerMap
      )
    );

    for (
      const career of
      publication.author
        .careers ?? []
    ) {
      append(
        getCareerReferenceName(
          career,
          careerMap
        )
      );
    }

    append(
      getCareerReferenceName(
        publication.author
          .profile?.career,
        careerMap
      )
    );

    for (
      const career of
      publication.author
        .profile?.careers ??
      []
    ) {
      append(
        getCareerReferenceName(
          career,
          careerMap
        )
      );
    }
  }

  return names;
}
