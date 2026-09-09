import React from "react";

import {
  Pressable,
  ScrollView,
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
  AppCard,
  AppText,
} from "../../../../shared/atoms";

type ProfileMenuItem = {
  key: string;
  label: string;

  iconName:
    React.ComponentProps<
      typeof MaterialIcons
    >["name"];

  route: string;

  visible?: boolean;
};

type ProfileInternalMenuProps = {
  canEditProfile?: boolean;
  canReadUsers?: boolean;

  onNavigate?: () => void;
};

export default function ProfileInternalMenu({
  canEditProfile = false,
  canReadUsers = false,

  onNavigate,
}: ProfileInternalMenuProps) {
  const router =
    useRouter();

  const { theme } =
    useAppTheme();

  const profileItems:
    ProfileMenuItem[] = [
    {
      key: "view-profile",
      label: "Ver perfil",
      iconName:
        "person-outline",
      route:
        "/(profile)",
    },

    {
      key: "edit-profile",
      label: "Editar perfil",
      iconName: "edit",
      route:
        "/(profile)/edit",
      visible:
        canEditProfile,
    },
  ];

  const friendItems:
    ProfileMenuItem[] = [
    {
      key:
        "friend-requests",
      label: "Solicitudes",
      iconName:
        "person-add-alt",
      route:
        "/(profile)/requests",
      visible:
        canReadUsers,
    },

    {
      key: "friends-list",
      label:
        "Lista de amigos",
      iconName: "people",
      route:
        "/(profile)/friends",
      visible:
        canReadUsers,
    },

    {
      key: "search-users",
      label:
        "Buscar usuarios",
      iconName:
        "person-search",
      route:
        "/(profile)/search-users",
      visible:
        canReadUsers,
    },

    {
      key: "blocked-users",
      label:
        "Usuarios bloqueados",
      iconName:
        "person-off",
      route:
        "/(profile)/blocked-users",
      visible:
        canReadUsers,
    },
  ];

  const navigate = (
    route: string
  ) => {
    onNavigate?.();

    router.push(
      route as any
    );
  };

  const renderItem = (
    item: ProfileMenuItem
  ) => {
    if (
      item.visible === false
    ) {
      return null;
    }

    return (
      <Pressable
        key={item.key}
        accessibilityRole="button"
        accessibilityLabel={
          item.label
        }
        onPress={() => {
          navigate(
            item.route
          );
        }}
        style={({
          pressed,
        }) => ({
          minHeight: 52,

          flexDirection: "row",
          alignItems: "center",

          gap:
            theme.spacing.md,

          paddingHorizontal:
            theme.spacing.md,

          paddingVertical:
            theme.spacing.sm,

          borderRadius:
            theme.radius.md,

          backgroundColor:
            pressed
              ? theme.colors
                  .surface.subtle
              : "transparent",
        })}
      >
        <MaterialIcons
          name={item.iconName}
          size={22}
          color={
            theme.colors.icon
              .primary
          }
        />

        <AppText
          variant="labelMd"
          style={{
            flex: 1,
          }}
        >
          {item.label}
        </AppText>

        <MaterialIcons
          name="chevron-right"
          size={21}
          color={
            theme.colors.icon
              .secondary
          }
        />
      </Pressable>
    );
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        gap:
          theme.spacing
            .sectionGap,

        paddingBottom:
          theme.spacing.xl,
      }}
    >
      <AppCard
        variant="subtle"
        style={{
          gap:
            theme.spacing.sm,
        }}
      >
        <AppText variant="h3">
          Perfil
        </AppText>

        <View
          style={{
            gap:
              theme.spacing.xs,
          }}
        >
          {profileItems.map(
            renderItem
          )}
        </View>
      </AppCard>

      <AppCard
        variant="subtle"
        style={{
          gap:
            theme.spacing.sm,
        }}
      >
        <AppText variant="h3">
          Amigos
        </AppText>

        <View
          style={{
            gap:
              theme.spacing.xs,
          }}
        >
          {friendItems.map(
            renderItem
          )}
        </View>
      </AppCard>
    </ScrollView>
  );
}
