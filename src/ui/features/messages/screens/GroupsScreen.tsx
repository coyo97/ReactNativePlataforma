import React from "react";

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
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  getGroupCreatorId,
  isGroupAdmin,
} from "../../../../types/group";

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
} from "../../../shared/molecules";

import {
  useGroups,
} from "../hooks/useGroups";

export default function GroupsScreen() {
  const router =
    useRouter();

  const { theme } =
    useAppTheme();

  const currentUserId =
    String(
      useAuthStore(
        (state) =>
          state.userId
      ) ?? ""
    );

  const groupsFeed =
    useGroups();

  return (
    <View
      style={{
        flex: 1,

        backgroundColor:
          theme.colors.surface
            .screen,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",

          gap:
            theme.spacing.md,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingTop:
            theme.spacing
              .screenPaddingVertical,

          paddingBottom:
            theme.spacing.md,
        }}
      >
        <Pressable
          onPress={() => {
            router.back();
          }}
        >
          <MaterialIcons
            name="arrow-back"
            size={24}
            color={
              theme.colors.icon
                .primary
            }
          />
        </Pressable>

        <View
          style={{
            flex: 1,
          }}
        >
          <ScreenHeader
            title="Grupos"
            description="Chats grupales en los que participas."
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Crear grupo"
          onPress={() => {
            router.push(
              "/(messages)/create-group" as any
            );
          }}
          style={{
            width: 44,
            height: 44,

            alignItems: "center",
            justifyContent:
              "center",

            borderRadius: 22,

            backgroundColor:
              theme.colors.brand
                .primary,
          }}
        >
          <MaterialIcons
            name="group-add"
            size={22}
            color={
              theme.colors.text
                .inverse
            }
          />
        </Pressable>
      </View>

      {groupsFeed.isLoading ? (
        <View
          style={{
            flex: 1,
            justifyContent:
              "center",
          }}
        >
          <Loader label="Cargando grupos..." />
        </View>
      ) : groupsFeed.isError ? (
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
            title="No se pudieron cargar los grupos"
            message={
              (
                groupsFeed.error as any
              )?.message ||
              "Ocurrió un error al consultar los grupos."
            }
            onRetry={
              groupsFeed.refresh
            }
          />
        </View>
      ) : (
        <FlatList
          data={
            groupsFeed.groups
          }

          keyExtractor={(
            group
          ) =>
            group._id
          }

          contentContainerStyle={{
            flexGrow: 1,

            gap:
              theme.spacing.sm,

            paddingHorizontal:
              theme.spacing
                .screenPaddingHorizontal,

            paddingBottom:
              theme.spacing.x4l,
          }}

          refreshing={
            groupsFeed.isRefreshing
          }

          onRefresh={
            groupsFeed.refresh
          }

          ListEmptyComponent={
            <EmptyState
              title="No perteneces a grupos"
              description="Crea un grupo para comenzar un chat grupal."
              iconName="groups"
            />
          }

          renderItem={({
            item: group,
          }) => {
            const creator =
              getGroupCreatorId(
                group
              ) ===
              currentUserId;

            const administrator =
              isGroupAdmin(
                group,
                currentUserId
              );

            return (
              <Pressable
                onPress={() => {
                  router.push({
                    pathname:
                      "/(messages)/group/[groupId]" as any,

                    params: {
                      groupId:
                        group._id,

                      groupName:
                        group.name,
                    },
                  });
                }}
                style={({
                  pressed,
                }) => ({
                  opacity:
                    pressed
                      ? 0.8
                      : 1,

                  flexDirection:
                    "row",

                  alignItems:
                    "center",

                  gap:
                    theme.spacing.md,

                  padding:
                    theme.spacing.md,

                  borderRadius:
                    theme.radius.lg,

                  borderWidth: 1,

                  borderColor:
                    theme.colors.border
                      .default,

                  backgroundColor:
                    theme.colors.surface
                      .card,
                })}
              >
                <View
                  style={{
                    width: 48,
                    height: 48,

                    borderRadius: 24,

                    alignItems:
                      "center",

                    justifyContent:
                      "center",

                    backgroundColor:
                      theme.colors
                        .surface
                        .subtle,
                  }}
                >
                  <MaterialIcons
                    name="groups"
                    size={25}
                    color={
                      theme.colors
                        .brand
                        .primary
                    }
                  />
                </View>

                <View
                  style={{
                    flex: 1,

                    gap:
                      theme.spacing.xs,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      color:
                        theme.colors
                          .text
                          .primary,

                      fontSize: 16,
                      fontWeight:
                        "700",
                    }}
                  >
                    {group.name}
                  </Text>

                  <Text
                    numberOfLines={2}
                    style={{
                      color:
                        theme.colors
                          .text
                          .secondary,

                      fontSize: 13,
                    }}
                  >
                    {group.description ||
                      "Chat grupal"}
                  </Text>

                  {creator ||
                  administrator ? (
                    <Text
                      style={{
                        color:
                          theme.colors
                            .brand
                            .primary,

                        fontSize: 12,
                        fontWeight:
                          "600",
                      }}
                    >
                      {creator
                        ? "Creador"
                        : "Administrador"}
                    </Text>
                  ) : null}
                </View>

                <MaterialIcons
                  name="chevron-right"
                  size={22}
                  color={
                    theme.colors.icon
                      .secondary
                  }
                />
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}
