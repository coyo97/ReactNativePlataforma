const BASE = "/publications";

export const PUBLICATIONS =
  BASE;

export const PUBLICATION_BY_ID = (
  publicationId: string
) =>
  `${BASE}/${publicationId}`;

export const PUBLICATIONS_MOST_LIKED =
  `${BASE}/most-liked`;

export const PUBLICATIONS_MOST_COMMENTED =
  `${BASE}/most-commented`;

export const PUBLICATIONS_BY_CAREER = (
  careerId: string
) =>
  `${BASE}/career/${careerId}`;

export const PUBLICATIONS_SEARCH =
  `${BASE}/search`;

export const PUBLICATION_LIKE = (
  publicationId: string
) =>
  `${BASE}/${publicationId}/like`;

export const PUBLICATION_UNLIKE = (
  publicationId: string
) =>
  `${BASE}/${publicationId}/unlike`;

export const PUBLICATION_REPORT = (
  publicationId: string
) =>
  `${BASE}/${publicationId}/report`;

export const USER_PUBLICATIONS =
  "/user-publications";

export const USER_PUBLICATION_BY_ID = (
  publicationId: string
) =>
  `/user-publications/${publicationId}`;
