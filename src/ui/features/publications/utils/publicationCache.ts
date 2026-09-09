import type {
  QueryClient,
} from "@tanstack/react-query";

import type {
  Publication,
} from "../../../../types/publication";

type PublicationUpdater = (
  publication: Publication
) => Publication;

function patchValue(
  value: unknown,

  publicationId: string,

  updater:
    PublicationUpdater
): unknown {
  if (!value) {
    return value;
  }

  if (
    Array.isArray(value)
  ) {
    return value.map(
      (item) =>
        patchValue(
          item,
          publicationId,
          updater
        )
    );
  }

  if (
    typeof value !==
      "object"
  ) {
    return value;
  }

  const object =
    value as Record<
      string,
      any
    >;

  if (
    object._id ===
    publicationId
  ) {
    return updater(
      object as Publication
    );
  }

  let changed = false;

  const next = {
    ...object,
  };

  if (
    Array.isArray(
      object.pages
    )
  ) {
    next.pages =
      object.pages.map(
        (
          page: unknown
        ) =>
          patchValue(
            page,
            publicationId,
            updater
          )
      );

    changed = true;
  }

  if (
    Array.isArray(
      object.publications
    )
  ) {
    next.publications =
      object.publications.map(
        (
          publication:
            Publication
        ) =>
          publication._id ===
          publicationId
            ? updater(
                publication
              )
            : publication
      );

    changed = true;
  }

  if (
    object.publication
  ) {
    next.publication =
      patchValue(
        object.publication,
        publicationId,
        updater
      );

    changed = true;
  }

  return changed
    ? next
    : value;
}

function removeValue(
  value: unknown,
  publicationId: string
): unknown {
  if (!value) {
    return value;
  }

  if (
    Array.isArray(value)
  ) {
    return value
      .filter(
        (item: any) =>
          item?._id !==
          publicationId
      )
      .map((item) =>
        removeValue(
          item,
          publicationId
        )
      );
  }

  if (
    typeof value !==
      "object"
  ) {
    return value;
  }

  const object =
    value as Record<
      string,
      any
    >;

  const next = {
    ...object,
  };

  let changed = false;

  if (
    Array.isArray(
      object.pages
    )
  ) {
    next.pages =
      object.pages.map(
        (
          page: unknown
        ) =>
          removeValue(
            page,
            publicationId
          )
      );

    changed = true;
  }

  if (
    Array.isArray(
      object.publications
    )
  ) {
    next.publications =
      object.publications.filter(
        (
          publication:
            Publication
        ) =>
          publication._id !==
          publicationId
      );

    changed = true;
  }

  if (
    object.publication?._id ===
    publicationId
  ) {
    return undefined;
  }

  return changed
    ? next
    : value;
}

export function patchPublicationInCache(
  queryClient: QueryClient,

  publicationId: string,

  updater:
    PublicationUpdater
): void {
  queryClient.setQueriesData(
    {
      queryKey: [
        "publications",
      ],
    },

    (current) =>
      patchValue(
        current,
        publicationId,
        updater
      )
  );

  queryClient.setQueriesData(
    {
      queryKey: [
        "publication",
      ],
    },

    (current) =>
      patchValue(
        current,
        publicationId,
        updater
      )
  );
}

export function removePublicationFromCache(
  queryClient: QueryClient,

  publicationId: string
): void {
  queryClient.setQueriesData(
    {
      queryKey: [
        "publications",
      ],
    },

    (current) =>
      removeValue(
        current,
        publicationId
      )
  );

  queryClient.removeQueries({
    queryKey: [
      "publication",
      publicationId,
    ],
  });
}
