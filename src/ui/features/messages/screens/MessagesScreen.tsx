import React, {
  useMemo,
  useState,
} from "react";

import {
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import {
  MaterialIcons,
} from "@expo/vector-icons";
import {
  useRouter,
} from "expo-router";

import {
  useQuery,
} from "@tanstack/react-query";

import MessageModuleTabs from "../components/messageModuleTabs/MessageModuleTabs";

import GroupsPanel from "../components/groupsPanel/GroupsPanel"

import getEnvVariables from "../../../../config/configEnvs";

import {
  fetchFriends,
} from "../../../../async/services/friendService";

import {
  getMyPermissions,
} from "../../../../async/services/permissionService";

import {
  userHasAdminRole,
  useAuthStore,
} from "../../../../utils/auth/session";

import type {
  ConversationSummary,
} from "../../../../types/message";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  Loader,
} from "../../../shared/atoms";

import {
  EmptyState,
  ErrorState,
  ScreenHeader,
  SearchInput,
} from "../../../shared/molecules";

import ConversationCard from "../components/conversationCard/ConversationCard";

import {
  useConversations,
} from "../hooks/useConversations";

export default function MessagesScreen() {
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
    searchText,
    setSearchText,
  ] = useState("");

  const [
  activeSection,
  setActiveSection,
] = useState<
  "private" | "groups"
>("private");

const isAdmin =
  Boolean(
    userHasAdminRole()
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

  const canReadMessages =
    isAdmin ||
    permissions.has(
      "message:read"
    ) ||
    permissions.has(
      "messages:read"
    );

  const conversationsFeed =
    useConversations(
      currentUserId
    );

  const friendsQuery =
    useQuery({
      queryKey: [
        "friends",
        "message-contacts",
      ],

      queryFn:
        fetchFriends,

      enabled:
        canReadMessages,

      staleTime:
        30_000,
    });

  const conversations =
    useMemo(() => {
      const map =
        new Map<
          string,
          ConversationSummary
        >();

      for (
        const conversation of
        conversationsFeed
          .conversations
      ) {
        map.set(
          String(
            conversation.peer
              ._id
          ),
          conversation
        );
      }

      for (
        const friend of
        friendsQuery.data ??
        []
      ) {
        if (
          friend._id ===
          currentUserId
        ) {
          continue;
        }

        if (
          map.has(
            friend._id
          )
        ) {
          continue;
        }

        map.set(
          friend._id,
          {
            peer: {
              _id:
                friend._id,

              username:
                friend.username,

              profilePicture:
                friend.profilePicture,

              profile:
                friend.profile,
            },

            lastMessageAt:
              null,

            lastMessage:
              null,

            unreadCount:
              0,
          }
        );
      }

      const normalizedSearch =
        searchText
          .trim()
          .toLowerCase();

      return Array.from(
        map.values()
      )
        .filter(
          (conversation) =>
            !normalizedSearch ||
            conversation.peer
              .username
              .toLowerCase()
              .includes(
                normalizedSearch
              )
        )
        .sort(
          (
            first,
            second
          ) => {
            if (
              !first.lastMessageAt
            ) {
              return 1;
            }

            if (
              !second.lastMessageAt
            ) {
              return -1;
            }

            return (
              new Date(
                second.lastMessageAt
              ).getTime() -
              new Date(
                first.lastMessageAt
              ).getTime()
            );
          }
        );
    }, [
      conversationsFeed
        .conversations,
      friendsQuery.data,
      currentUserId,
      searchText,
    ]);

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
        }}
      >
        <Loader label="Comprobando permisos..." />
      </View>
    );
  }

  if (!canReadMessages) {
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
          title="Acceso restringido"
          message="No tienes el permiso message:read."
        />
      </View>
    );
  }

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

        paddingBottom:
          theme.spacing.sm,
      }}
    >
      <ScreenHeader
        title="Mensajería"
        description="Conversaciones privadas y chats grupales."
      />

      <MessageModuleTabs
        active={
          activeSection
        }
        onChange={
          setActiveSection
        }
      />

      {activeSection ===
      "private" ? (
        <SearchInput
          value={
            searchText
          }
          onChangeText={
            setSearchText
          }
          onClear={() => {
            setSearchText("");
          }}
          placeholder="Buscar conversación..."
        />
      ) : null}
    </View>

    {activeSection ===
    "private" ? (
      <FlatList
        data={
          conversations
        }
        keyExtractor={(
          conversation
        ) =>
          String(
            conversation
              .peer
              ._id
          )
        }
        contentContainerStyle={{
          flexGrow: 1,

          gap:
            theme.spacing
              .itemGap,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingBottom:
            theme.spacing.x4l,
        }}
        showsVerticalScrollIndicator={
          false
        }
        refreshing={
          conversationsFeed
            .isRefreshing
        }
        onRefresh={
          conversationsFeed
            .refresh
        }
        ListEmptyComponent={
          conversationsFeed
            .isLoading ||
          friendsQuery
            .isLoading ? (
            <View
              style={{
                flex: 1,

                justifyContent:
                  "center",
              }}
            >
              <Loader label="Cargando conversaciones..." />
            </View>
          ) : (
            <EmptyState
              title="No hay conversaciones"
              description="Añade amigos para comenzar a conversar."
              iconName="chat-bubble-outline"
            />
          )
        }
        renderItem={({
          item,
        }) => (
          <ConversationCard
            conversation={
              item
            }
            baseUrl={
              HOST
            }
            online={
              conversationsFeed
                .onlineIds
                .has(
                  String(
                    item
                      .peer
                      ._id
                  )
                )
            }
            onPress={() => {
              const peerId =
                String(
                  item
                    .peer
                    ._id
                );

              conversationsFeed
                .markConversationOpened(
                  peerId
                );

              router.push({
                pathname:
                  "/(messages)/[peerId]" as any,

                params: {
                  peerId,

                  username:
                    item
                      .peer
                      .username,
                },
              });
            }}
          />
        )}
      />
    ) : (
      <GroupsPanel />
    )}
  </View>
);
}
