import React from "react";

import {
  View,
} from "react-native";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import AppText from "../../text/AppText";

import {
  createAppBadgeStyles,
  getAppBadgeColors,
} from "./appBadge.styles";

import type {
  AppBadgeProps,
} from "./appBadge.types";

export default function AppBadge({
  label,
  children,

  variant = "default",
  size = "sm",

  style,
  textStyle,
}: AppBadgeProps) {
  const { theme } =
    useAppTheme();

  const styles =
    createAppBadgeStyles(
      theme,
      size
    );

  const colors =
    getAppBadgeColors(
      theme,
      variant
    );

  const content =
    children ?? label;

  return (
    <View
      style={[
        styles.container,

        {
          backgroundColor:
            colors.backgroundColor,

          borderColor:
            colors.borderColor,
        },

        style,
      ]}
    >
      {typeof content === "string" ||
      typeof content === "number" ? (
        <AppText
          variant="labelXs"
          style={[
            styles.text,

            {
              color:
                colors.textColor,
            },

            textStyle,
          ]}
        >
          {content}
        </AppText>
      ) : (
        content
      )}
    </View>
  );
}
