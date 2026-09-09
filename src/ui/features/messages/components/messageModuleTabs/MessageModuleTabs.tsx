import React from "react";

import {
  Pressable,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppText,
} from "../../../../shared/atoms";

export type MessageModuleSection =
  | "private"
  | "groups";

type MessageModuleTabsProps = {
  active:
    MessageModuleSection;

  onChange: (
    section:
      MessageModuleSection
  ) => void;
};

export default function MessageModuleTabs({
  active,
  onChange,
}: MessageModuleTabsProps) {
  const { theme } =
    useAppTheme();

  const items: Array<{
    key:
      MessageModuleSection;
    label: string;
    icon:
      React.ComponentProps<
        typeof MaterialIcons
      >["name"];
  }> = [
    {
      key: "private",
      label: "Privados",
      icon: "chat-bubble-outline",
    },
    {
      key: "groups",
      label: "Grupos",
      icon: "groups",
    },
  ];

  return (
    <View
      style={{
        flexDirection: "row",

        gap:
          theme.spacing.sm,

        padding:
          theme.spacing.xs,

        borderRadius:
          theme.radius.lg,

        backgroundColor:
          theme.colors.surface
            .subtle,
      }}
    >
      {items.map((item) => {
        const selected =
          active === item.key;

        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{
              selected,
            }}
            onPress={() => {
              onChange(item.key);
            }}
            style={({
              pressed,
            }) => ({
              flex: 1,

              minHeight: 44,

              flexDirection:
                "row",

              alignItems:
                "center",

              justifyContent:
                "center",

              gap:
                theme.spacing.sm,

              borderRadius:
                theme.radius.md,

              backgroundColor:
                selected
                  ? theme.colors
                      .brand
                      .primary
                  : "transparent",

              opacity:
                pressed
                  ? 0.78
                  : 1,
            })}
          >
            <MaterialIcons
              name={item.icon}
              size={20}
              color={
                selected
                  ? theme.colors
                      .text.inverse
                  : theme.colors
                      .icon.primary
              }
            />

            <AppText
              variant="labelMd"
              style={{
                color:
                  selected
                    ? theme.colors
                        .text
                        .inverse
                    : theme.colors
                        .text
                        .primary,
              }}
            >
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
