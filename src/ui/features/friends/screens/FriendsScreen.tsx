import React, {
  useMemo,
  useState,
} from "react";

import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  View,
} from "react-native";

import {
  useRouter,
} from "expo-router";

import {
  useQuery,
} from "@tanstack/react-query";

import getEnvVariables from "../../../../config/configEnvs";

import {
  getMyPermissions,
} from "../../../../async/services/permissionService";

import {
  userHasAdminRole,
  useAuthStore,
} from "../../../../utils/auth/session";

import type {
  FriendUser,
  FriendshipStatus,
} from "../../../../types/friend";

import {
  getFriendshipStatus,
  getFriendshipStatusLabel,
} from "../../../../types/friend";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  EmptyState,
  ErrorState,
  ScreenHeader,
  SearchInput,
} from "../../../shared/molecules";

import FriendUserCard from "../components/friendUserCard/FriendUserCard";

import {
  useBlockedUsers,
} from "../hooks/useBlockedUsers";

import {
  useFriendRequests,
} from "../hooks/useFriendRequests";

import {
  useFriendsList,
} from "../hooks/useFriendsList";

import {
  useUserSearch,
} from "../hooks/useUserSearch";

export type FriendsSection =
  | "requests"
  | "friends"
  | "search"
  | "blocked";

type FriendsScreenProps = {
  initialTab?:
    FriendsSection;

  showInternalTabs?: boolean;
};

type FriendsTab =
  | "requests"
  | "friends"
  | "search"
  | "blocked";

const TABS: Array<{
  value: FriendsTab;
  label: string;
}> = [
  {
    value: "requests",
    label: "Solicitudes",
  },
  {
    value: "friends",
    label: "Amigos",
  },
  {
    value: "search",
    label: "Buscar",
  },
  {
    value: "blocked",
    label: "Bloqueados",
  },
];

export default function FriendsScreen({
  initialTab = "requests",

  showInternalTabs = true,
}: FriendsScreenProps) {
  const router =
    useRouter();

  const { theme } =
    useAppTheme();

  const {
    HOST,
  } = getEnvVariables();

  const currentUserId =
    useAuthStore(
      (state) =>
        state.userId
    );

const [
  activeTab,
  setActiveTab,
] =
  useState<FriendsSection>(
    initialTab
  );

  const [
    searchText,
    setSearchText,
  ] = useState("");

  const [
    submittedSearch,
    setSubmittedSearch,
  ] = useState("");

  const isAdmin =
    userHasAdminRole();

  const permissionsQuery =
    useQuery({
      queryKey: [
        "me",
        "permissions",
      ],

      queryFn:
        getMyPermissions,

      enabled:
        !isAdmin,

      staleTime:
        5 * 60 * 1000,
    });

  const permissions =
    useMemo(
      () =>
        new Set(
          (
            permissionsQuery
              .data ?? []
          ).map(
            (permission) =>
              permission
                .trim()
                .toLowerCase()
          )
        ),

      [
        permissionsQuery
          .data,
      ]
    );

  const canReadUsers =
    isAdmin ||
    permissions.has(
      "user:read"
    ) ||
    permissions.has(
      "users:read"
    );

  const requestsFeed =
    useFriendRequests(
      canReadUsers &&
      activeTab ===
        "requests"
    );

  const friendsFeed =
    useFriendsList(
      canReadUsers &&
      activeTab ===
        "friends"
    );

  const blockedFeed =
    useBlockedUsers(
      canReadUsers &&
      activeTab ===
        "blocked"
    );

  const searchFeed =
    useUserSearch(
      submittedSearch,

      canReadUsers &&
      activeTab ===
        "search"
    );

  const openProfile = (
    user: FriendUser
  ) => {
    router.push({
      pathname:
        "/(profile)/view" as any,

      params: {
        userProfileId:
          user._id,

        username:
          user.username,
      },
    });
  };

  const showActionError = (
    error: any,
    fallback: string
  ) => {
    Alert.alert(
      "No se pudo completar",

      error?.message ||
        fallback
    );
  };

  const runAction =
    async (
      action: () =>
        Promise<unknown>,

      fallback: string
    ) => {
      try {
        await action();
      } catch (error) {
        showActionError(
          error,
          fallback
        );
      }
    };

  const confirmRemove = (
    user: FriendUser
  ) => {
    Alert.alert(
      "Eliminar amigo",

      `¿Deseas eliminar a ${user.username} de tu lista de amigos?`,

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Eliminar",
          style: "destructive",

          onPress: () => {
            void runAction(
              () =>
                friendsFeed.remove(
                  user._id
                ),

              "No se pudo eliminar al amigo."
            );
          },
        },
      ]
    );
  };

  const confirmBlock = (
    user: FriendUser
  ) => {
    Alert.alert(
      "Bloquear usuario",

      `¿Deseas bloquear a ${user.username}? Será eliminado de tu lista de amigos.`,

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Bloquear",
          style: "destructive",

          onPress: () => {
            void runAction(
              () =>
                friendsFeed.block(
                  user._id
                ),

              "No se pudo bloquear al usuario."
            );
          },
        },
      ]
    );
  };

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
            theme.colors
              .surface
              .screen,
        }}
      >
        <Loader label="Comprobando permisos..." />
      </View>
    );
  }

  if (!canReadUsers) {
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
            theme.colors
              .surface
              .screen,
        }}
      >
        <ErrorState
          title="Acceso restringido"
          message="No tienes el permiso user:read para acceder al módulo Amigos."
        />
      </View>
    );
  }

  const renderUserList = ({
    users,
    isLoading,
    isError,
    error,
    isRefreshing,
    refresh,
    emptyTitle,
    emptyDescription,
    renderCard,
  }: {
    users: FriendUser[];

    isLoading: boolean;
    isError: boolean;
    error: unknown;

    isRefreshing: boolean;
    refresh: () => void;

    emptyTitle: string;
    emptyDescription: string;

    renderCard: (
      user: FriendUser
    ) => React.ReactElement;
  }) => {
    if (
      isLoading &&
      !users.length
    ) {
      return (
        <View
          style={{
            flex: 1,
            justifyContent:
              "center",
          }}
        >
          <Loader label="Cargando usuarios..." />
        </View>
      );
    }

    if (
      isError &&
      !users.length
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
          }}
        >
          <ErrorState
            title="No se pudieron cargar los usuarios"
            message={
              (error as any)
                ?.message ||
              "No fue posible obtener la información."
            }
            onRetry={refresh}
          />
        </View>
      );
    }

    return (
      <FlatList
        data={users}

        keyExtractor={(
          user
        ) => user._id}

        contentContainerStyle={{
          flexGrow: 1,

          gap:
            theme.spacing
              .itemGap,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingTop:
            theme.spacing.md,

          paddingBottom:
            theme.spacing.x4l,
        }}

        showsVerticalScrollIndicator={false}

        refreshing={
          isRefreshing
        }

        onRefresh={
          refresh
        }

        ListEmptyComponent={
          <EmptyState
            title={emptyTitle}
            description={
              emptyDescription
            }
            iconName="people-outline"
          />
        }

        renderItem={({
          item,
        }) =>
          renderCard(item)
        }
      />
    );
  };

  const renderSearchCard = (
    user: FriendUser
  ) => {
    const status =
      getFriendshipStatus(
        user,
        currentUserId
      );

    const pending =
      searchFeed.pendingUserId ===
      user._id;

    const runSearchAction = (
      action:
        | "send"
        | "cancel"
        | "accept"
        | "reject"
    ) => {
      void runAction(
        () =>
          searchFeed.runAction(
            user._id,
            action
          ),

        "No se pudo actualizar la solicitud."
      );
    };

    if (
      status === "none"
    ) {
      return (
        <FriendUserCard
          user={user}
          baseUrl={HOST}
          showEmail
          onPress={() =>
            openProfile(user)
          }
          primaryAction={{
            label:
              "Enviar solicitud",

            loading: pending,

            onPress: () =>
              runSearchAction(
                "send"
              ),
          }}
        />
      );
    }

    if (
      status ===
      "request_sent"
    ) {
      return (
        <FriendUserCard
          user={user}
          baseUrl={HOST}
          showEmail
          statusLabel="Solicitud enviada"
          onPress={() =>
            openProfile(user)
          }
          secondaryAction={{
            label: "Cancelar",

            variant:
              "neutral",

            loading: pending,

            onPress: () =>
              runSearchAction(
                "cancel"
              ),
          }}
        />
      );
    }

    if (
      status ===
      "request_received"
    ) {
      return (
        <FriendUserCard
          user={user}
          baseUrl={HOST}
          showEmail
          statusLabel="Te envió una solicitud"
          onPress={() =>
            openProfile(user)
          }
          primaryAction={{
            label: "Aceptar",

            loading: pending,

            onPress: () =>
              runSearchAction(
                "accept"
              ),
          }}
          secondaryAction={{
            label: "Rechazar",

            variant:
              "danger",

            loading: pending,

            onPress: () =>
              runSearchAction(
                "reject"
              ),
          }}
        />
      );
    }

    return (
      <FriendUserCard
        user={user}
        baseUrl={HOST}
        showEmail
        statusLabel={
          getFriendshipStatusLabel(
            status as FriendshipStatus
          )
        }
        onPress={() =>
          openProfile(user)
        }
      />
    );
  };

  return (
    <View
      style={{
        flex: 1,

        backgroundColor:
          theme.colors
            .surface
            .screen,
      }}
    >
<View
  style={{
    gap:
      theme.spacing.md,

    paddingHorizontal:
      theme.spacing
        .screenPaddingHorizontal,

    paddingTop:
      theme.spacing
        .screenPaddingVertical,
  }}
>
  <ScreenHeader
    title="Amigos"
    description="Gestiona tus solicitudes, amistades y usuarios bloqueados."
  />

  {showInternalTabs ? (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        gap:
          theme.spacing.sm,
      }}
    >
      {TABS.map(
        (tab) => {
          const selected =
            activeTab ===
            tab.value;

          return (
            <Pressable
              key={tab.value}
              onPress={() => {
                setActiveTab(
                  tab.value
                );
              }}
              style={({
                pressed,
              }) => ({
                paddingHorizontal:
                  theme.spacing.md,

                paddingVertical:
                  theme.spacing.sm,

                borderRadius:
                  theme.radius
                    .infinity,

                backgroundColor:
                  selected
                    ? theme.colors
                        .brand
                        .primary
                    : theme.colors
                        .surface
                        .subtle,

                opacity:
                  pressed
                    ? 0.75
                    : 1,
              })}
            >
              <AppText
                variant="labelSm"
                style={{
                  color:
                    selected
                      ? theme
                          .colors
                          .text
                          .inverse
                      : theme
                          .colors
                          .text
                          .primary,
                }}
              >
                {tab.label}
              </AppText>
            </Pressable>
          );
        }
      )}
    </ScrollView>
  ) : null}

  {activeTab ===
  "search" ? (
    <SearchInput
      value={searchText}
      onChangeText={
        setSearchText
      }
      onSubmit={(
        value
      ) => {
        setSubmittedSearch(
          value.trim()
        );
      }}
      onClear={() => {
        setSearchText("");
        setSubmittedSearch(
          ""
        );
      }}
      loading={
        searchFeed.isLoading
      }
      placeholder="Nombre de usuario o correo..."
    />
  ) : null}
</View>
      {activeTab ===
      "requests"
        ? renderUserList({
            users:
              requestsFeed.requests,

            isLoading:
              requestsFeed.isLoading,

            isError:
              requestsFeed.isError,

            error:
              requestsFeed.error,

            isRefreshing:
              requestsFeed.isRefreshing,

            refresh:
              requestsFeed.refresh,

            emptyTitle:
              "No hay solicitudes",

            emptyDescription:
              "No tienes solicitudes de amistad pendientes.",

            renderCard: (
              user
            ) => {
              const accepting =
                requestsFeed
                  .acceptingUserId ===
                user._id;

              const rejecting =
                requestsFeed
                  .rejectingUserId ===
                user._id;

              return (
                <FriendUserCard
                  user={user}
                  baseUrl={HOST}
                  onPress={() =>
                    openProfile(
                      user
                    )
                  }
                  primaryAction={{
                    label:
                      "Aceptar",

                    loading:
                      accepting,

                    onPress: () => {
                      void runAction(
                        () =>
                          requestsFeed.accept(
                            user._id
                          ),

                        "No se pudo aceptar la solicitud."
                      );
                    },
                  }}
                  secondaryAction={{
                    label:
                      "Rechazar",

                    variant:
                      "danger",

                    loading:
                      rejecting,

                    onPress: () => {
                      void runAction(
                        () =>
                          requestsFeed.reject(
                            user._id
                          ),

                        "No se pudo rechazar la solicitud."
                      );
                    },
                  }}
                />
              );
            },
          })
        : null}

      {activeTab ===
      "friends"
        ? renderUserList({
            users:
              friendsFeed.friends,

            isLoading:
              friendsFeed.isLoading,

            isError:
              friendsFeed.isError,

            error:
              friendsFeed.error,

            isRefreshing:
              friendsFeed.isRefreshing,

            refresh:
              friendsFeed.refresh,

            emptyTitle:
              "Aún no tienes amigos",

            emptyDescription:
              "Busca usuarios y envía solicitudes de amistad.",

            renderCard: (
              user
            ) => (
              <FriendUserCard
                user={user}
                baseUrl={HOST}
                statusLabel="Amigo"
                onPress={() =>
                  openProfile(
                    user
                  )
                }
                primaryAction={{
                  label:
                    "Eliminar",

                  variant:
                    "danger",

                  loading:
                    friendsFeed
                      .removingUserId ===
                    user._id,

                  onPress: () =>
                    confirmRemove(
                      user
                    ),
                }}
                secondaryAction={{
                  label:
                    "Bloquear",

                  variant:
                    "neutral",

                  loading:
                    friendsFeed
                      .blockingUserId ===
                    user._id,

                  onPress: () =>
                    confirmBlock(
                      user
                    ),
                }}
              />
            ),
          })
        : null}

      {activeTab ===
      "blocked"
        ? renderUserList({
            users:
              blockedFeed.blockedUsers,

            isLoading:
              blockedFeed.isLoading,

            isError:
              blockedFeed.isError,

            error:
              blockedFeed.error,

            isRefreshing:
              blockedFeed.isRefreshing,

            refresh:
              blockedFeed.refresh,

            emptyTitle:
              "No hay usuarios bloqueados",

            emptyDescription:
              "Los usuarios que bloquees aparecerán aquí.",

            renderCard: (
              user
            ) => (
              <FriendUserCard
                user={user}
                baseUrl={HOST}
                statusLabel="Bloqueado"
                primaryAction={{
                  label:
                    "Desbloquear",

                  loading:
                    blockedFeed
                      .unblockingUserId ===
                    user._id,

                  onPress: () => {
                    void runAction(
                      () =>
                        blockedFeed.unblock(
                          user._id
                        ),

                      "No se pudo desbloquear al usuario."
                    );
                  },
                }}
              />
            ),
          })
        : null}

      {activeTab ===
      "search" ? (
        !submittedSearch ? (
          <View
            style={{
              flex: 1,
              justifyContent:
                "center",

              paddingHorizontal:
                theme.spacing
                  .screenPaddingHorizontal,
            }}
          >
            <EmptyState
              title="Buscar usuarios"
              description="Escribe al menos dos caracteres para buscar por nombre o correo."
              iconName="person-search"
            />
          </View>
        ) : renderUserList({
            users:
              searchFeed.users,

            isLoading:
              searchFeed.isLoading,

            isError:
              searchFeed.isError,

            error:
              searchFeed.error,

            isRefreshing:
              searchFeed.isRefreshing,

            refresh:
              searchFeed.refresh,

            emptyTitle:
              "No se encontraron usuarios",

            emptyDescription:
              "Prueba con otro nombre de usuario o correo.",

            renderCard:
              renderSearchCard,
          })
      ) : null}
    </View>
  );
}
