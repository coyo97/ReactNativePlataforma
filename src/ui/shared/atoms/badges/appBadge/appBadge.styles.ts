import {
  StyleSheet,
} from "react-native";

import type {
  AppTheme,
} from "../../../../../theme/types";

import type {
  AppBadgeSize,
  AppBadgeVariant,
} from "./appBadge.types";

export const getAppBadgeColors = (
  theme: AppTheme,
  variant: AppBadgeVariant
) => {
  switch (variant) {
    case "success":
      return {
        backgroundColor:
          theme.colors.feedback.successSurface,

        textColor:
          theme.colors.feedback.success,

        borderColor:
          theme.colors.feedback.success,
      };

    case "warning":
      return {
        backgroundColor:
          theme.colors.feedback.warningSurface,

        textColor:
          theme.colors.feedback.warning,

        borderColor:
          theme.colors.feedback.warning,
      };

    case "error":
      return {
        backgroundColor:
          theme.colors.feedback.errorSurface,

        textColor:
          theme.colors.feedback.error,

        borderColor:
          theme.colors.feedback.error,
      };

    case "info":
      return {
        backgroundColor:
          theme.colors.feedback.infoSurface,

        textColor:
          theme.colors.feedback.info,

        borderColor:
          theme.colors.feedback.info,
      };

    case "accent":
      return {
        backgroundColor:
          theme.colors.feedback.infoSurface,

        textColor:
          theme.colors.text.accent,

        borderColor:
          theme.colors.border.focus,
      };

    case "default":
    default:
      return {
        backgroundColor:
          theme.colors.surface.subtle,

        textColor:
          theme.colors.text.secondary,

        borderColor:
          theme.colors.border.default,
      };
  }
};

export const createAppBadgeStyles = (
  theme: AppTheme,
  size: AppBadgeSize
) =>
  StyleSheet.create({
    container: {
      alignSelf: "flex-start",

      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",

      minHeight:
        size === "sm"
          ? 26
          : 30,

      paddingHorizontal:
        size === "sm"
          ? theme.spacing.sm
          : theme.spacing.md,

      borderWidth: 1,

      borderRadius:
        theme.radius.infinity,
    },

    text: {
      fontSize:
        size === "sm"
          ? theme.typography.label.xs.fontSize
          : theme.typography.label.sm.fontSize,

      lineHeight:
        size === "sm"
          ? theme.typography.label.xs.lineHeight
          : theme.typography.label.sm.lineHeight,

      fontWeight: "700",
    },
  });
