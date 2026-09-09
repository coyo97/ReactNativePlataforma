import React, {
  type ComponentProps,
} from "react";

import {
  Pressable,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

type MaterialIconName =
  ComponentProps<
    typeof MaterialIcons
  >["name"];

type AppIconButtonVariant =
  | "default"
  | "accent"
  | "danger"
  | "inverse";

type AppIconButtonProps = {
  iconName:
    MaterialIconName;

  accessibilityLabel:
    string;

  onPress: () => void;

  variant?:
    AppIconButtonVariant;

  size?: number;
  iconSize?: number;

  disabled?: boolean;

  style?:
    StyleProp<ViewStyle>;
};

export default function AppIconButton({
  iconName,
  accessibilityLabel,

  onPress,

  variant = "default",

  size = 40,
  iconSize = 22,

  disabled = false,

  style,
}: AppIconButtonProps) {
  const { theme } =
    useAppTheme();

  const colors = (() => {
    switch (variant) {
      case "accent":
        return {
          background:
            theme.colors
              .feedback
              .infoSurface,

          foreground:
            theme.colors
              .text
              .accent,
        };

      case "danger":
        return {
          background:
            theme.colors
              .feedback
              .errorSurface,

          foreground:
            theme.colors
              .feedback
              .error,
        };

      case "inverse":
        return {
          background:
            theme.colors
              .surface
              .inverse,

          foreground:
            theme.colors
              .text
              .inverse,
        };

      case "default":
      default:
        return {
          background:
            theme.colors
              .surface
              .subtle,

          foreground:
            theme.colors
              .text
              .secondary,
        };
    }
  })();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel
      }
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={({
        pressed,
      }) => [
        {
          width: size,
          height: size,

          alignItems: "center",
          justifyContent: "center",

          borderRadius:
            theme.radius.infinity,

          backgroundColor:
            colors.background,

          opacity:
            disabled
              ? 0.45
              : pressed
                ? 0.72
                : 1,
        },

        style,
      ]}
    >
      <MaterialIcons
        name={iconName}
        size={iconSize}
        color={
          colors.foreground
        }
      />
    </Pressable>
  );
}
