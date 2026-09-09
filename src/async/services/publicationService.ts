import {
  del,
  get,
  post,
  postMultipartWithProgress,
  put,
} from "../api";

import getEnvVariables from "../../config/configEnvs";

import * as Routes from "../routes/publicationRoutes";

import type {
  Publication,
  PublicationListParams,
  PublicationListResponse,
  PublicationPagination,
} from "../../types/publication";

type PublicationMutationResponse = {
  publication: Publication;
};

type RawPublicationListResponse = {
  publications?: Publication[];
  pagination?: PublicationPagination;
};

const {
  HOST,
  SERVICE,
} = getEnvVariables();

const url = (
  path: string
): string =>
  `${HOST}${SERVICE}${path}`;

/* =====================================================
   PARÁMETROS
===================================================== */

function buildListParams(
  options: PublicationListParams = {}
): Record<string, string | number> {
  const params:
    Record<
      string,
      string | number
    > = {};

  if (
    typeof options.page ===
    "number"
  ) {
    params.page =
      options.page;
  }

  if (
    typeof options.limit ===
    "number"
  ) {
    params.limit =
      options.limit;
  }

  const query =
    options.query?.trim();

  if (query) {
    params.query = query;
  }

  const tag =
    options.tag?.trim();

  if (tag) {
    params.tag = tag;
  }

  if (
    options.tags?.length
  ) {
    params.tags =
      options.tags
        .map((item) =>
          item.trim()
        )
        .filter(Boolean)
        .join(",");
  }

  if (
    options.careerId
  ) {
    params.careerId =
      options.careerId;
  }

  return params;
}

/* =====================================================
   NORMALIZAR RESPUESTA
===================================================== */

function normalizePublicationList(
  response:
    | RawPublicationListResponse
    | Publication[]
): PublicationListResponse {
  if (
    Array.isArray(response)
  ) {
    return {
      publications:
        response,
    };
  }

  return {
    publications:
      response.publications ??
      [],

    pagination:
      response.pagination,
  };
}

/* =====================================================
   LISTADO GENÉRICO
===================================================== */

export async function fetchPublications(
  path: string =
    Routes.PUBLICATIONS,

  options:
    PublicationListParams = {}
): Promise<PublicationListResponse> {
  const response = await get<
    RawPublicationListResponse |
    Publication[]
  >(
    url(path),
    buildListParams(options)
  );

  return normalizePublicationList(
    response
  );
}

/* =====================================================
   PUBLICACIONES RECIENTES
===================================================== */

export function listPublications(
  options:
    PublicationListParams = {}
): Promise<PublicationListResponse> {
  return fetchPublications(
    Routes.PUBLICATIONS,
    options
  );
}

/* =====================================================
   MÁS GUSTADAS
===================================================== */

export function listMostLikedPublications(
  options:
    PublicationListParams = {}
): Promise<PublicationListResponse> {
  return fetchPublications(
    Routes.PUBLICATIONS_MOST_LIKED,
    options
  );
}

/* =====================================================
   MÁS COMENTADAS
===================================================== */

export function listMostCommentedPublications(
  options:
    PublicationListParams = {}
): Promise<PublicationListResponse> {
  return fetchPublications(
    Routes.PUBLICATIONS_MOST_COMMENTED,
    options
  );
}

/* =====================================================
   POR CARRERA
===================================================== */

export function listPublicationsByCareer(
  careerId: string,

  options:
    PublicationListParams = {}
): Promise<PublicationListResponse> {
  return fetchPublications(
    Routes.PUBLICATIONS_BY_CAREER(
      careerId
    ),

    options
  );
}

/* =====================================================
   BÚSQUEDA
===================================================== */

export function searchPublications(
  options:
    PublicationListParams = {}
): Promise<PublicationListResponse> {
  return fetchPublications(
    Routes.PUBLICATIONS_SEARCH,
    options
  );
}

/* =====================================================
   MIS PUBLICACIONES
===================================================== */

export async function listMyPublications(
  options:
    Pick<
      PublicationListParams,
      "page" | "limit"
    > = {}
): Promise<PublicationListResponse> {
  const response = await get<
    RawPublicationListResponse |
    Publication[]
  >(
    url(
      Routes.USER_PUBLICATIONS
    ),

    buildListParams(options)
  );

  return normalizePublicationList(
    response
  );
}

/* =====================================================
   DETALLE
===================================================== */

export async function getPublicationById(
  publicationId: string
): Promise<Publication> {
  const response = await get<
    PublicationMutationResponse
  >(
    url(
      Routes.PUBLICATION_BY_ID(
        publicationId
      )
    )
  );

  return response.publication;
}

/* =====================================================
   CREAR
===================================================== */

export async function createPublication(
  formData: FormData,

  onProgress?: (
    percentage: number
  ) => void
): Promise<Publication> {
  const endpoint = url(
    Routes.PUBLICATIONS
  );

  const response = onProgress
    ? await postMultipartWithProgress<
        PublicationMutationResponse
      >(
        endpoint,
        formData,
        onProgress
      )
    : await post<
        PublicationMutationResponse
      >(
        endpoint,
        formData,
        true
      );

  return response.publication;
}

/* =====================================================
   ACTUALIZAR
===================================================== */

export async function updatePublication(
  publicationId: string,
  formData: FormData
): Promise<Publication> {
  const response = await put<
    PublicationMutationResponse
  >(
    url(
      Routes.USER_PUBLICATION_BY_ID(
        publicationId
      )
    ),

    formData,
    true
  );

  return response.publication;
}

/* =====================================================
   ELIMINAR
===================================================== */

export async function deletePublication(
  publicationId: string
): Promise<void> {
  await del<void>(
    url(
      Routes.PUBLICATION_BY_ID(
        publicationId
      )
    )
  );
}

/* =====================================================
   ME GUSTA
===================================================== */

export async function likePublication(
  publicationId: string
): Promise<void> {
  await post<void>(
    url(
      Routes.PUBLICATION_LIKE(
        publicationId
      )
    ),

    {}
  );
}

export async function unlikePublication(
  publicationId: string
): Promise<void> {
  await post<void>(
    url(
      Routes.PUBLICATION_UNLIKE(
        publicationId
      )
    ),

    {}
  );
}

/* =====================================================
   REPORTAR
===================================================== */

export async function reportPublication(
  publicationId: string,
  reason: string
): Promise<void> {
  const normalizedReason =
    reason.trim();

  if (!normalizedReason) {
    throw new Error(
      "Debes indicar el motivo del reporte."
    );
  }

  await post<void>(
    url(
      Routes.PUBLICATION_REPORT(
        publicationId
      )
    ),

    {
      reason:
        normalizedReason,
    }
  );
}
