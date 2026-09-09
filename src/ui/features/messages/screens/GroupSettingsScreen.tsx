import React from "react";

import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  Loader,
} from "../../../shared/atoms";

import {
  ErrorState,
} from "../../../shared/molecules";

import {
  useGroupMembers,
} from "../hooks/useGroupMembers";

export default function GroupSettingsScreen() {
  const router =
    useRouter();

  const params =
    useLocalSearchParams<{
      groupId?: string;
      groupName?: string;
    }>();

  const { theme } =
    useAppTheme();

  const currentUserId =
    String(
      useAuthStore(
        (state) =>
          state.userId
      ) ?? ""
    );

  const groupId =
    typeof params.groupId ===
    "string"
      ? params.groupId
      : "";

  const groupName =
    typeof params.groupName ===
    "string"
      ? params.groupName
      : "Grupo";

  const groupMembers =
    useGroupMembers(
      groupId,
      currentUserId
    );

  const openMemberActions = (
    memberId: string,
    username: string
  ) => {
    const memberIsCreator =
      groupMembers.isMemberCreator(
        memberId
      );

    if (memberIsCreator) {
      Alert.alert(
        username,
        "Este usuario es el creador del grupo."
      );

      return;
    }

    const memberIsAdmin =
      groupMembers.isMemberAdmin(
        memberId
      );

    const buttons: any[] = [
      {
        text: "Cancelar",
        style: "cancel",
      },
    ];

    if (
      groupMembers.canManageMembers &&
      memberId !==
        currentUserId
    ) {
      buttons.unshift({
        text:
          "Quitar del grupo",

        style:
          "destructive",

        onPress: () => {
          void groupMembers.removeMember(
            memberId
          );
        },
      });
    }

    if (
      groupMembers.canManageAdmins
    ) {
      buttons.unshift({
        text:
          memberIsAdmin
            ? "Revocar administrador"
            : "Hacer administrador",

        onPress: () => {
          if (memberIsAdmin) {
            void groupMembers.revokeAdmin(
              memberId
            );
          } else {
            void groupMembers.grantAdmin(
              memberId
            );
          }
        },
      });
    }

    Alert.alert(
      username,
      memberIsAdmin
        ? "Administrador del grupo"
        : "Miembro del grupo",
      buttons
    );
  };

  const handleLeaveOrDelete =
    () => {
      if (
        groupMembers.isCreator
      ) {
        Alert.alert(
          "Eliminar grupo",
          "El grupo, sus miembros y su acceso al chat serán eliminados.",
          [
            {
              text:
                "Cancelar",

              style:
                "cancel",
            },

            {
              text:
                "Eliminar",

              style:
                "destructive",

              onPress:
                async () => {
                  await groupMembers.removeGroup();

                  router.replace(
                    "/(messages)/groups" as any
                  );
                },
            },
          ]
        );

        return;
      }

      Alert.alert(
        "Salir del grupo",
        `¿Deseas salir de ${groupName}?`,
        [
          {
            text:
              "Cancelar",

            style:
              "cancel",
          },

          {
            text:
              "Salir",

            style:
              "destructive",

            onPress:
              async () => {
                await groupMembers.leave();

                router.replace(
                  "/(messages)/groups" as any
                );
              },
          },
        ]
      );
    };

  if (
    groupMembers.isLoading
  ) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent:
            "center",
        }}
      >
        <Loader label="Cargando configuración..." />
      </View>
    );
  }

  if (
    groupMembers.isError
  ) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent:
            "center",
        }}
      >
        <ErrorState
          title="No se pudo cargar el grupo"
          message="No fue posible obtener los miembros del grupo."
          onRetry={() => {
            void groupMembers.refresh();
          }}
        />
      </View>
    );
  }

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

          paddingVertical:
            theme.spacing.md,

          borderBottomWidth: 1,

          borderBottomColor:
            theme.colors.divider,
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
          <Text
            style={{
              color:
                theme.colors.text
                  .primary,

              fontSize: 18,
              fontWeight: "700",
            }}
          >
            {groupName}
          </Text>

          <Text
            style={{
              color:
                theme.colors.text
                  .secondary,

              fontSize: 12,
            }}
          >
            Configuración del grupo
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          gap:
            theme.spacing.xl,

          padding:
            theme.spacing
              .screenPaddingHorizontal,

          paddingBottom:
            theme.spacing.x4l,
        }}
      >
        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <Text
            style={{
              color:
                theme.colors.text
                  .primary,

              fontSize: 17,
              fontWeight: "700",
            }}
          >
            Miembros
          </Text>

          {groupMembers.members.map(
            (member) => {
              const creator =
                groupMembers.isMemberCreator(
                  member._id
                );

              const administrator =
                groupMembers.isMemberAdmin(
                  member._id
                );

              return (
                <Pressable
                  key={member._id}
                  onPress={() => {
                    openMemberActions(
                      member._id,
                      member.username
                    );
                  }}
                  style={{
                    flexDirection:
                      "row",

                    alignItems:
                      "center",

                    gap:
                      theme.spacing.md,

                    minHeight: 56,

                    padding:
                      theme.spacing.md,

                    borderRadius:
                      theme.radius.md,

                    backgroundColor:
                      theme.colors
                        .surface.card,

                    borderWidth: 1,

                    borderColor:
                      theme.colors
                        .border.default,
                  }}
                >
                  <MaterialIcons
                    name="person"
                    size={24}
                    color={
                      theme.colors
                        .icon.primary
                    }
                  />

                  <View
                    style={{
                      flex: 1,
                    }}
                  >
                    <Text
                      style={{
                        color:
                          theme.colors
                            .text
                            .primary,

                        fontWeight:
                          "600",
                      }}
                    >
                      {member.username}
                    </Text>

                    <Text
                      style={{
                        color:
                          theme.colors
                            .text
                            .secondary,

                        fontSize: 12,
                      }}
                    >
                      {creator
                        ? "Creador"
                        : administrator
                          ? "Administrador"
                          : "Miembro"}
                    </Text>
                  </View>

                  {(groupMembers.canManageMembers ||
                    groupMembers.canManageAdmins) &&
                  !creator ? (
                    <MaterialIcons
                      name="more-vert"
                      size={22}
                      color={
                        theme.colors
                          .icon
                          .secondary
                      }
                    />
                  ) : null}
                </Pressable>
              );
            }
          )}
        </View>

        {groupMembers.canManageMembers ? (
          <View
            style={{
              gap:
                theme.spacing.sm,
            }}
          >
            <Text
              style={{
                color:
                  theme.colors.text
                    .primary,

                fontSize: 17,
                fontWeight: "700",
              }}
            >
              Agregar amigos
            </Text>

            {groupMembers.availableFriends.length ? (
              groupMembers.availableFriends.map(
                (friend) => (
                  <View
                    key={friend._id}
                    style={{
                      flexDirection:
                        "row",

                      alignItems:
                        "center",

                      gap:
                        theme.spacing.md,

                      minHeight: 56,

                      padding:
                        theme.spacing.md,

                      borderRadius:
                        theme.radius.md,

                      backgroundColor:
                        theme.colors
                          .surface.card,
                    }}
                  >
                    <MaterialIcons
                      name="person-add"
                      size={22}
                      color={
                        theme.colors
                          .brand
                          .primary
                      }
                    />

                    <Text
                      style={{
                        flex: 1,

                        color:
                          theme.colors
                            .text
                            .primary,

                        fontWeight:
                          "600",
                      }}
                    >
                      {friend.username}
                    </Text>

                    <Pressable
                      disabled={
                        groupMembers.busy
                      }
                      onPress={() => {
                        void groupMembers.addMember(
                          friend._id
                        );
                      }}
                      style={{
                        paddingHorizontal:
                          theme.spacing.md,

                        paddingVertical:
                          theme.spacing.sm,

                        borderRadius:
                          theme.radius.md,

                        backgroundColor:
                          theme.colors
                            .brand
                            .primary,

                        opacity:
                          groupMembers.busy
                            ? 0.5
                            : 1,
                      }}
                    >
                      <Text
                        style={{
                          color:
                            theme.colors
                              .text
                              .inverse,

                          fontWeight:
                            "700",
                        }}
                      >
                        Agregar
                      </Text>
                    </Pressable>
                  </View>
                )
              )
            ) : (
              <Text
                style={{
                  color:
                    theme.colors.text
                      .secondary,
                }}
              >
                Todos tus amigos ya pertenecen al grupo.
              </Text>
            )}
          </View>
        ) : null}

        <Pressable
          disabled={
            groupMembers.busy
          }
          onPress={
            handleLeaveOrDelete
          }
          style={{
            minHeight: 48,

            alignItems: "center",
            justifyContent:
              "center",

            borderRadius:
              theme.radius.md,

            borderWidth: 1,

            borderColor:
              theme.colors
                .feedback.error,

            backgroundColor:
              theme.colors
                .feedback
                .errorSurface,

            opacity:
              groupMembers.busy
                ? 0.5
                : 1,
          }}
        >
          <Text
            style={{
              color:
                theme.colors
                  .feedback.error,

              fontWeight: "700",
            }}
          >
            {groupMembers.isCreator
              ? "Eliminar grupo"
              : "Salir del grupo"}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
