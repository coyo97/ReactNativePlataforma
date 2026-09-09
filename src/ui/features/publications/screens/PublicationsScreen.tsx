import React, {
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Share,
  View,
} from "react-native";

import {
  useRouter,
} from "expo-router";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import getEnvVariables from "../../../../config/configEnvs";

import {
  createPublication,
  deletePublication,
  likePublication,
  reportPublication,
  unlikePublication,
  updatePublication,
} from "../../../../async/services/publicationService";

import {
  getMyPermissions,
} from "../../../../async/services/permissionService";

import {
  listCareers,
} from "../../../../async/services/careerService";

import type {
  Publication,
  PublicationFeedFilter,
} from "../../../../types/publication";

import {
  getPublicationLikeUserId,
} from "../../../../types/publication";

import {
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  ACTIONS,
  MODULES,
  normalizePermList,
  permKey,
} from "../../../shared/permissions/modules";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppIconButton,
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  ErrorState,
  ScreenHeader,
  SegmentedControl,
} from "../../../shared/molecules";

import {
  usePublicationsFeed,
} from "../hooks/usePublicationsFeed";

import {
  useMyPublicationsFeed,
} from "../hooks/useMyPublicationsFeed";

import {
  patchPublicationInCache,
  removePublicationFromCache,
} from "../utils/publicationCache";

import PublicationsFeed from "../components/publicationsFeed/PublicationsFeed";

import PublicationFormModal from "../components/publicationFormModal/PublicationFormModal";

import PublicationFiltersModal from "../components/publicationFiltersModal/PublicationFiltersModal";

import ReportPublicationModal from "../components/reportPublicationModal/ReportPublicationModal";

type FeedMode =
  | "all"
  | "mine";

function normalizeSearchValue(
  value: string
): string {
  return value
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .trim()
    .toLowerCase();
}

function parseRoles(
  rolesJson: string
): string[] {
  try {
    const parsed =
      JSON.parse(
        rolesJson
      );

    if (
      !Array.isArray(
        parsed
      )
    ) {
      return [];
    }

    return parsed
      .map((role) =>
        String(role)
          .trim()
          .toLowerCase()
      )
      .filter(Boolean);
  } catch {
    return [];
  }
}

export default function PublicationsScreen() {
  const router =
    useRouter();

  const queryClient =
    useQueryClient();

  const { theme } =
    useAppTheme();

  const {
    HOST,
  } = getEnvVariables();

  const token =
    useAuthStore(
      (state) =>
        state.token
    );

  const userId =
    useAuthStore(
      (state) =>
        state.userId
    );

  const rolesJson =
    useAuthStore(
      (state) =>
        state.rolesJson
    );

  const [
    feedMode,
    setFeedMode,
  ] =
    useState<FeedMode>(
      "all"
    );

  const [
    filter,
    setFilter,
  ] =
    useState<PublicationFeedFilter>(
      "mostRecent"
    );

  const [
    careerId,
    setCareerId,
  ] = useState("");

  const [
    searchText,
    setSearchText,
  ] = useState("");

  const [
    submittedSearch,
    setSubmittedSearch,
  ] = useState("");

  const [
    activeTag,
    setActiveTag,
  ] = useState("");

  const [
    filtersVisible,
    setFiltersVisible,
  ] = useState(false);

  const [
    createVisible,
    setCreateVisible,
  ] = useState(false);

  const [
    editingPublication,
    setEditingPublication,
  ] =
    useState<Publication | null>(
      null
    );

  const [
    reportingPublication,
    setReportingPublication,
  ] =
    useState<Publication | null>(
      null
    );

  /* =====================================================
     ROLES Y PERMISOS
  ===================================================== */

  const roleNames =
    useMemo(
      () =>
        parseRoles(
          rolesJson
        ),
      [rolesJson]
    );

  const isAdmin =
    roleNames.includes(
      "admin"
    ) ||
    roleNames.includes(
      "admi"
    ) ||
    roleNames.includes(
      "administrator"
    );

  const permissionsQuery =
    useQuery({
      queryKey: [
        "me",
        "permissions",
      ],

      queryFn:
        getMyPermissions,

      enabled:
        Boolean(token) &&
        !isAdmin,

      staleTime:
        5 * 60 * 1000,
    });

  const permissionSet =
    useMemo(
      () =>
        new Set(
          normalizePermList(
            permissionsQuery
              .data ?? []
          )
        ),

      [
        permissionsQuery
          .data,
      ]
    );

  const hasPermission = (
    moduleName: string,
    actionName:
      | "read"
      | "create"
      | "update"
      | "delete"
  ): boolean => {
    if (isAdmin) {
      return true;
    }

    return permissionSet.has(
      permKey(
        moduleName,
        actionName
      )
    );
  };

  const canReadPublications =
    hasPermission(
      MODULES.PUBLICATION,
      ACTIONS.READ
    );

  const canCreatePublication =
    hasPermission(
      MODULES.PUBLICATION,
      ACTIONS.CREATE
    );

  const canDeletePublication =
    hasPermission(
      MODULES.PUBLICATION,
      ACTIONS.DELETE
    );

  const canViewMyPublications =
    hasPermission(
      MODULES.USER_PUBLICATION,
      ACTIONS.READ
    );

  const canEditMyPublications =
    hasPermission(
      MODULES.USER_PUBLICATION,
      ACTIONS.UPDATE
    );

  /* =====================================================
     CARRERAS
  ===================================================== */

  const careersQuery =
    useQuery({
      queryKey: [
        "careers",
      ],

      queryFn:
        listCareers,

      enabled:
        Boolean(token),

      staleTime:
        5 * 60 * 1000,
    });

  const careers =
    careersQuery.data ??
    [];

  const careerMap =
    useMemo(
      () =>
        Object.fromEntries(
          careers.map(
            (career) => [
              career._id,
              career.name,
            ]
          )
        ),

      [careers]
    );

  /* =====================================================
     FEED GENERAL
  ===================================================== */

  const allFeed =
    usePublicationsFeed({
      filter,
      careerId,

      query:
        submittedSearch,

      tag:
        activeTag,

      enabled:
        feedMode === "all" &&
        canReadPublications,
    });

  /* =====================================================
     MIS PUBLICACIONES
  ===================================================== */

  const myFeed =
    useMyPublicationsFeed({
      enabled:
        feedMode === "mine" &&
        canViewMyPublications,
    });

  const filteredMyPublications =
    useMemo(() => {
      const query =
        normalizeSearchValue(
          submittedSearch
        );

      const tag =
        normalizeSearchValue(
          activeTag
        );

      return myFeed.publications.filter(
        (publication) => {
          if (tag) {
            const hasTag =
              publication.tags?.some(
                (item) =>
                  normalizeSearchValue(
                    item
                  ) === tag
              );

            if (!hasTag) {
              return false;
            }
          }

          if (!query) {
            return true;
          }

          const searchable =
            normalizeSearchValue(
              [
                publication.title,
                publication.content,
                ...(publication.tags ??
                  []),
              ].join(" ")
            );

          return searchable.includes(
            query
          );
        }
      );
    }, [
      myFeed.publications,
      submittedSearch,
      activeTag,
    ]);

  const activePublications =
    feedMode === "mine"
      ? filteredMyPublications
      : allFeed.publications;

  const activeFeed =
    feedMode === "mine"
      ? myFeed
      : allFeed;

  /* =====================================================
     ME GUSTA OPTIMISTA
  ===================================================== */

  const likeMutation =
    useMutation({
      mutationFn: async ({
        publicationId,
        nextLiked,
      }: {
        publicationId: string;
        nextLiked: boolean;
      }) => {
        if (!userId) {
          throw new Error(
            "Debes iniciar sesión."
          );
        }

        if (nextLiked) {
          await likePublication(
            publicationId
          );
        } else {
          await unlikePublication(
            publicationId
          );
        }
      },

      onMutate: async ({
        publicationId,
        nextLiked,
      }) => {
        await queryClient.cancelQueries({
          queryKey: [
            "publications",
          ],
        });

        const snapshots =
          queryClient.getQueriesData({
            queryKey: [
              "publications",
            ],
          });

        patchPublicationInCache(
          queryClient,
          publicationId,
          (publication) => {
            const currentLikes =
              publication.likes ??
              [];

            const nextLikes =
              nextLiked
                ? currentLikes.some(
                    (like) =>
                      getPublicationLikeUserId(
                        like
                      ) === userId
                  )
                  ? currentLikes
                  : [
                      ...currentLikes,
                      userId,
                    ]
                : currentLikes.filter(
                    (like) =>
                      getPublicationLikeUserId(
                        like
                      ) !== userId
                  );

            return {
              ...publication,

              likes:
                nextLikes,

              isLikedByCurrentUser:
                nextLiked,
            };
          }
        );

        return {
          snapshots,
        };
      },

      onError: (
        mutationError: any,
        _variables,
        context
      ) => {
        for (
          const [
            queryKey,
            data,
          ] of
          context?.snapshots ??
          []
        ) {
          queryClient.setQueryData(
            queryKey,
            data
          );
        }

        Alert.alert(
          "No se pudo actualizar",

          mutationError?.message ||
            "No se pudo actualizar el me gusta."
        );
      },

      onSettled: () => {
        void queryClient.invalidateQueries({
          queryKey: [
            "publications",
          ],
        });
      },
    });

  /* =====================================================
     ELIMINAR
  ===================================================== */

  const deleteMutation =
    useMutation({
      mutationFn: (
        publicationId:
          string
      ) =>
        deletePublication(
          publicationId
        ),

      onSuccess: (
        _response,
        publicationId
      ) => {
        removePublicationFromCache(
          queryClient,
          publicationId
        );

        void queryClient.invalidateQueries({
          queryKey: [
            "publications",
          ],
        });
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo eliminar",

          mutationError?.message ||
            "No se pudo eliminar la publicación."
        );
      },
    });

  /* =====================================================
     REPORTAR
  ===================================================== */

  const reportMutation =
    useMutation({
      mutationFn: async (
        reason: string
      ) => {
        if (
          !reportingPublication
        ) {
          throw new Error(
            "No se seleccionó la publicación."
          );
        }

        await reportPublication(
          reportingPublication._id,
          reason
        );
      },

      onSuccess: () => {
        Alert.alert(
          "Reporte enviado",
          "La publicación será revisada por moderación."
        );

        setReportingPublication(
          null
        );
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo reportar",

          mutationError?.message ||
            "No se pudo enviar el reporte."
        );
      },
    });

  /* =====================================================
     CREAR Y EDITAR
  ===================================================== */

  const closePublicationForm =
    () => {
      setCreateVisible(
        false
      );

      setEditingPublication(
        null
      );
    };

  const handleCreated = (
    _publication:
      Publication
  ) => {
    setFeedMode("all");

    void queryClient.invalidateQueries({
      queryKey: [
        "publications",
      ],
    });
  };

  const handleUpdated = (
    publication:
      Publication
  ) => {
    patchPublicationInCache(
      queryClient,
      publication._id,
      () => publication
    );

    void queryClient.invalidateQueries({
      queryKey: [
        "publications",
      ],
    });
  };

  /* =====================================================
     ELIMINACIÓN CON CONFIRMACIÓN
  ===================================================== */

  const askDelete = (
    publication:
      Publication
  ) => {
    Alert.alert(
      "Eliminar publicación",

      `¿Seguro que quieres eliminar “${publication.title}”? Esta acción no se puede deshacer.`,

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Eliminar",
          style: "destructive",

          onPress: () => {
            deleteMutation.mutate(
              publication._id
            );
          },
        },
      ]
    );
  };

  /* =====================================================
     NAVEGACIÓN
  ===================================================== */

  const openAuthor = (
    authorId: string,
    username: string
  ) => {
    router.push({
      pathname:
        "/(profile)/view" as any,

      params: {
        userProfileId:
          authorId,

        username,
      },
    });
  };

  const openComments = (
    publication:
      Publication
  ) => {
    router.push({
      pathname:
        "/(publications)/comments" as any,

      params: {
        publicationId:
          publication._id,

        publicationTitle:
          publication.title,
      },
    });
  };

  const sharePublication =
    async (
      publication:
        Publication
    ) => {
      try {
        await Share.share({
          title:
            publication.title,

          message: [
            publication.title,
            "",
            publication.content,
          ].join("\n"),
        });
      } catch (
        shareError: any
      ) {
        Alert.alert(
          "No se pudo compartir",

          shareError?.message ||
            "No se pudo abrir el menú para compartir."
        );
      }
    };

  /* =====================================================
     FILTRO POR ETIQUETA
  ===================================================== */

  const handleTagPress = (
    tag: string
  ) => {
    setActiveTag(
      normalizeSearchValue(
        tag
      )
    );
  };

  const clearTag = () => {
    setActiveTag("");
  };

  /* =====================================================
     ENCABEZADO
  ===================================================== */

  const feedDescription =
    feedMode === "mine"
      ? "Materiales y publicaciones creadas por ti."
      : "Comparte y descubre materiales académicos.";

  const headerContent = (
    <View
      style={{
        gap:
          theme.spacing
            .sectionGap,
      }}
    >
      <ScreenHeader
        title="Publicaciones"
        description={
          feedDescription
        }
      />

      {canViewMyPublications ? (
        <SegmentedControl
          value={feedMode}
          onChange={(
            value
          ) => {
            setFeedMode(
              value
            );

            setActiveTag("");
            setSearchText("");
            setSubmittedSearch(
              ""
            );
          }}
          options={[
            {
              value: "all",
              label: "Todas",
            },
            {
              value: "mine",
              label:
                "Mis publicaciones",
            },
          ]}
        />
      ) : null}

      {feedMode === "all" ? (
        <AppButton
          label="Filtros"
          variant="ghost"
          appearance="outline"
          fullWidth
          onPress={() => {
            setFiltersVisible(
              true
            );
          }}
        />
      ) : null}

      {activeTag ? (
        <AppCard
          variant="subtle"
          style={{
            flexDirection: "row",
            alignItems: "center",

            gap:
              theme.spacing.md,
          }}
        >
          <View
            style={{
              flex: 1,

              gap:
                theme.spacing.xs,
            }}
          >
            <AppText
              variant="captionMd"
              color="secondary"
            >
              Filtrando por etiqueta
            </AppText>

            <AppText variant="labelMd">
              #{activeTag}
            </AppText>
          </View>

          <AppButton
            label="Limpiar"
            size="sm"
            variant="ghost"
            appearance="outline"
            onPress={
              clearTag
            }
          />
        </AppCard>
      ) : null}
    </View>
  );

  /* =====================================================
     ESTADOS DE PERMISOS
  ===================================================== */

  if (!token) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          backgroundColor:
            theme.colors.surface.screen,
        }}
      >
        <ErrorState
          title="Sesión requerida"
          message="Debes iniciar sesión para acceder a las publicaciones."
        />
      </View>
    );
  }

  if (
    !isAdmin &&
    permissionsQuery.isLoading
  ) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          backgroundColor:
            theme.colors.surface.screen,
        }}
      >
        <Loader label="Comprobando permisos..." />
      </View>
    );
  }

  if (
    !isAdmin &&
    permissionsQuery.isError
  ) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          backgroundColor:
            theme.colors.surface.screen,
        }}
      >
        <ErrorState
          title="No se pudieron comprobar los permisos"
          message={
            (
              permissionsQuery.error as any
            )?.message ||
            "No fue posible obtener tus permisos."
          }
          onRetry={() => {
            void permissionsQuery.refetch();
          }}
        />
      </View>
    );
  }

  if (!canReadPublications) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          backgroundColor:
            theme.colors.surface.screen,
        }}
      >
        <ErrorState
          title="Acceso restringido"
          message="No tienes el permiso publication:read para ver este módulo."
        />
      </View>
    );
  }

  /* =====================================================
     INTERFAZ
  ===================================================== */

  return (
    <View
      style={{
        flex: 1,

        backgroundColor:
          theme.colors.surface.screen,
      }}
    >
      <PublicationsFeed
        baseUrl={HOST}

        publications={
          activePublications
        }

        searchValue={
          searchText
        }

        onSearchChange={
          setSearchText
        }

        onSearchSubmit={(
          value
        ) => {
          setSubmittedSearch(
            value
          );
        }}

        onSearchClear={() => {
          setSearchText("");
          setSubmittedSearch("");
        }}

        searchLoading={
          Boolean(
            submittedSearch
          ) &&
          activeFeed.isRefreshing
        }

        isLoading={
          activeFeed.isLoading
        }

        isError={
          activeFeed.isError
        }

        errorMessage={
          (
            activeFeed.error as any
          )?.message
        }

        isRefreshing={
          activeFeed.isRefreshing
        }

        isLoadingMore={
          activeFeed.isLoadingMore
        }

        hasMore={
          activeFeed.hasMore
        }

        onRefresh={
          activeFeed.refresh
        }

        onLoadMore={
          activeFeed.loadMore
        }

        headerContent={
          headerContent
        }

        careerMap={
          careerMap
        }

        likingPublicationId={
          likeMutation.isPending
            ? likeMutation.variables
                ?.publicationId
            : null
        }

        deletingPublicationId={
          deleteMutation.isPending
            ? deleteMutation.variables
            : null
        }

        canEditPublication={
          canEditMyPublications
        }

        canDeletePublication={
          canDeletePublication
        }

        onLike={(
          publicationId
        ) => {
          likeMutation.mutate({
            publicationId,
            nextLiked: true,
          });
        }}

        onUnlike={(
          publicationId
        ) => {
          likeMutation.mutate({
            publicationId,
            nextLiked: false,
          });
        }}

        onAuthor={
          openAuthor
        }

        onComments={
          openComments
        }

        onReport={(
          publication
        ) => {
          setReportingPublication(
            publication
          );
        }}

        onShare={(
          publication
        ) => {
          void sharePublication(
            publication
          );
        }}

        onTagPress={
          handleTagPress
        }

        onEdit={(
          publication
        ) => {
          setEditingPublication(
            publication
          );
        }}

        onDelete={
          askDelete
        }
      />

      {canCreatePublication ? (
        <AppIconButton
          iconName="add"
          accessibilityLabel="Crear publicación"
          variant="inverse"
          size={58}
          iconSize={28}
          onPress={() => {
            setCreateVisible(
              true
            );
          }}
          style={{
            position:
              "absolute",

            right:
              theme.spacing
                .screenPaddingHorizontal,

            bottom:
              theme.spacing.xl,
          }}
        />
      ) : null}

      <PublicationFiltersModal
        visible={
          filtersVisible
        }

        careers={
          careers
        }

        filter={
          filter
        }

        careerId={
          careerId
        }

        onClose={() => {
          setFiltersVisible(
            false
          );
        }}

        onApply={(
          nextFilter,
          nextCareer
        ) => {
          setFilter(
            nextFilter
          );

          setCareerId(
            nextCareer
          );
        }}
      />

      <PublicationFormModal
        visible={
          createVisible ||
          Boolean(
            editingPublication
          )
        }

        mode={
          editingPublication
            ? "edit"
            : "create"
        }

        publication={
          editingPublication ||
          undefined
        }

        careers={
          careers
        }

        onClose={
          closePublicationForm
        }

        onSubmit={async (
          formData,
          onProgress
        ) => {
          if (
            editingPublication
          ) {
            return updatePublication(
              editingPublication._id,
              formData
            );
          }

          return createPublication(
            formData,
            onProgress
          );
        }}

        onCreated={
          handleCreated
        }

        onUpdated={
          handleUpdated
        }
      />

      <ReportPublicationModal
        visible={
          Boolean(
            reportingPublication
          )
        }

        publication={
          reportingPublication
        }

        submitting={
          reportMutation.isPending
        }

        onClose={() => {
          if (
            !reportMutation.isPending
          ) {
            setReportingPublication(
              null
            );
          }
        }}

        onSubmit={async (
          reason
        ) => {
          await reportMutation.mutateAsync(
            reason
          );
        }}
      />
    </View>
  );
}
