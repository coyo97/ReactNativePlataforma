import {
  StyleSheet,
  type ViewStyle,
} from "react-native";

import type {
  AppTheme,
} from "../../../../../theme/types";

import type {
  AppCardPadding,
  AppCardVariant,
} from "./appCard.types";

const getPadding = (
  theme: AppTheme,
  padding: AppCardPadding
): number => {
  switch (padding) {
    case "none":
      return 0;

    case "sm":
      return theme.spacing.sm;

    case "lg":
      return theme.spacing.xl;

    case "md":
    default:
      return theme.spacing.cardPadding;
  }
};

const getVariantStyle = (
  theme: AppTheme,
  variant: AppCardVariant
): ViewStyle => {
  switch (variant) {
    case "outlined":
      return {
        backgroundColor:
          theme.colors.surface.card,

        borderColor:
          theme.colors.border.default,

        borderWidth: 1,
      };

    case "elevated":
      return {
        backgroundColor:
          theme.colors.surface.elevated,

        borderColor:
          theme.colors.border.default,

        borderWidth: 1,

        ...theme.shadows.sm,
      };

    case "subtle":
      return {
        backgroundColor:
          theme.colors.surface.subtle,

        borderColor:
          theme.colors.border.default,

        borderWidth: 1,
      };

    case "inverse":
      return {
        backgroundColor:
          theme.colors.surface.inverse,

        borderColor:
          theme.colors.surface.inverse,

        borderWidth: 1,
      };

    case "default":
    default:
      return {
        backgroundColor:
          theme.colors.surface.card,

        borderColor:
          theme.colors.border.default,

        borderWidth: 1,
      };
  }
};

export const createAppCardStyles = (
  theme: AppTheme,
  variant: AppCardVariant,
  padding: AppCardPadding
) => {
  return StyleSheet.create({
    container: {
      width: "100%",

      borderRadius:
        theme.radius.md2x,

      padding:
        getPadding(theme, padding),

      ...getVariantStyle(
        theme,
        variant
      ),
    },
  });
};
