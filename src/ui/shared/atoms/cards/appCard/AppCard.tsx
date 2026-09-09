import React from "react";

import {
  Pressable,
  View,
} from "react-native";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  createAppCardStyles,
} from "./appCard.styles";

import type {
  AppCardProps,
} from "./appCard.types";

export default function AppCard({
  children,

  variant = "default",
  padding = "md",

  onPress,
  disabled = false,

  accessibilityLabel,

  style,
}: AppCardProps) {
  const { theme } = useAppTheme();

  const styles =
    createAppCardStyles(
      theme,
      variant,
      padding
    );

  if (!onPress) {
    return (
      <View
        style={[
          styles.container,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel
      }
      accessibilityState={{
        disabled,
      }}
      style={({ pressed }) => [
        styles.container,

        {
          opacity: disabled
            ? 0.5
            : pressed
              ? 0.86
              : 1,
        },

        style,
      ]}
    >
      {children}
    </Pressable>
  );
}
