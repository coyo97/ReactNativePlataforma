import React, {
  useMemo,
} from "react";

import {
  FlatList,
  Pressable,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useRouter,
} from "expo-router";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  useAuthStore,
} from "../../../../../utils/auth/session";

import {
  getGroupCreatorId,
  isGroupAdmin,
} from "../../../../../types/group";

import {
  AppText,
  Loader,
} from "../../../../shared/atoms";

import {
  EmptyState,
  ErrorState,
} from "../../../../shared/molecules";

import {
  useGroups,
} from "../../hooks/useGroups";

export default function GroupsPanel() {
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

  const groups =
    useMemo(
      () =>
        [...groupsFeed.groups].sort(
          (
            first,
            second
          ) =>
            first.name.localeCompare(
              second.name,
              "es"
            )
        ),

      [groupsFeed.groups]
    );

  if (groupsFeed.isLoading) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",
        }}
      >
        <Loader label="Cargando grupos..." />
      </View>
    );
  }

  if (groupsFeed.isError) {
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
          title="No se pudieron cargar los grupos"
          message={
            (
              groupsFeed.error as any
            )?.message ||
            "No fue posible consultar tus grupos."
          }
          onRetry={
            groupsFeed.refresh
          }
        />
      </View>
    );
  }

  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <View
        style={{
          flexDirection: "row",

          alignItems: "center",

          justifyContent:
            "space-between",

          gap:
            theme.spacing.md,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingVertical:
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
          <AppText variant="h3">
            Chats grupales
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Grupos en los que participas.
          </AppText>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Crear grupo"
          onPress={() => {
            router.push(
              "/(messages)/create-group" as any
            );
          }}
          style={({
            pressed,
          }) => ({
            width: 46,
            height: 46,

            alignItems: "center",
            justifyContent:
              "center",

            borderRadius: 23,

            backgroundColor:
              theme.colors.brand
                .primary,

            opacity:
              pressed
                ? 0.78
                : 1,
          })}
        >
          <MaterialIcons
            name="group-add"
            size={23}
            color={
              theme.colors.text
                .inverse
            }
          />
        </Pressable>
      </View>

      <FlatList
        data={groups}

        keyExtractor={(
          group
        ) => group._id}

        showsVerticalScrollIndicator={false}

        refreshing={
          groupsFeed.isRefreshing
        }

        onRefresh={
          groupsFeed.refresh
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

        ListEmptyComponent={
          <EmptyState
            title="No tienes grupos"
            description="Crea un grupo para comenzar una conversación grupal."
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
              accessibilityRole="button"
              accessibilityLabel={`Abrir grupo ${group.name}`}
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
                minHeight: 74,

                flexDirection:
                  "row",

                alignItems:
                  "center",

                gap:
                  theme.spacing.md,

                padding:
                  theme.spacing.md,

                borderWidth: 1,

                borderColor:
                  theme.colors
                    .border.default,

                borderRadius:
                  theme.radius.lg,

                backgroundColor:
                  pressed
                    ? theme.colors
                        .surface
                        .subtle
                    : theme.colors
                        .surface.card,
              })}
            >
              <View
                style={{
                  width: 48,
                  height: 48,

                  alignItems:
                    "center",

                  justifyContent:
                    "center",

                  borderRadius: 24,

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
                <AppText
                  variant="labelMd"
                  numberOfLines={1}
                >
                  {group.name}
                </AppText>

                <AppText
                  variant="bodySm"
                  color="secondary"
                  numberOfLines={1}
                >
                  {group.description ||
                    "Conversación grupal"}
                </AppText>

                {creator ||
                administrator ? (
                  <AppText
                    variant="captionMd"
                    style={{
                      color:
                        theme.colors
                          .brand
                          .primary,
                    }}
                  >
                    {creator
                      ? "Creador"
                      : "Administrador"}
                  </AppText>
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
    </View>
  );
}
