import {
  Platform,
  type TextStyle,
} from "react-native";

import type {
  AppTheme,
} from "../../../../theme/types";

import type {
  AppTextColor,
  AppTextVariant,
} from "./appText.types";

const systemFontFamily = Platform.select({
  ios: "System",
  android: "sans-serif",
  default: "System",
});

const withSystemFont = (
  style: TextStyle
): TextStyle => ({
  ...style,
  fontFamily: systemFontFamily,
});

export const getAppTextVariantStyle = (
  theme: AppTheme,
  variant: AppTextVariant
): TextStyle => {
  switch (variant) {
    case "h1":
      return withSystemFont({
        ...theme.typography.heading.h1.sans.semiBold,
      } as TextStyle);

    case "h2":
      return withSystemFont({
        ...theme.typography.heading.h2.sans.semiBold,
      } as TextStyle);

    case "h3":
      return withSystemFont({
        ...theme.typography.heading.h3.sans.regular,
        fontWeight: "700",
      } as TextStyle);

    case "bodyXl":
      return withSystemFont({
        ...theme.typography.body.xl,
      } as TextStyle);

    case "bodyLg":
      return withSystemFont({
        ...theme.typography.body.lg,
      } as TextStyle);

    case "bodySm":
      return withSystemFont({
        ...theme.typography.body.sm,
      } as TextStyle);

    case "bodyXs":
      return withSystemFont({
        ...theme.typography.body.xs,
      } as TextStyle);

    case "labelLg":
      return withSystemFont({
        ...theme.typography.label.lg,
      } as TextStyle);

    case "labelMd":
      return withSystemFont({
        ...theme.typography.label.md,
      } as TextStyle);

    case "labelSm":
      return withSystemFont({
        ...theme.typography.label.sm,
      } as TextStyle);

    case "labelXs":
      return withSystemFont({
        ...theme.typography.label.xs,
      } as TextStyle);

    case "buttonMd":
      return withSystemFont({
        ...theme.typography.button.md,
      } as TextStyle);

    case "buttonSm":
      return withSystemFont({
        ...theme.typography.button.sm,
      } as TextStyle);

    case "captionMd":
      return withSystemFont({
        ...theme.typography.caption.md,
      } as TextStyle);

    case "captionSm":
      return withSystemFont({
        ...theme.typography.caption.sm,
      } as TextStyle);

    case "bodyMd":
    default:
      return withSystemFont({
        ...theme.typography.body.md,
      } as TextStyle);
  }
};

export const getAppTextColor = (
  theme: AppTheme,
  color: AppTextColor
): string => {
  switch (color) {
    case "secondary":
      return theme.colors.text.secondary;

    case "muted":
      return theme.colors.text.muted;

    case "inverse":
      return theme.colors.text.inverse;

    case "accent":
      return theme.colors.text.accent;

    case "success":
      return theme.colors.feedback.success;

    case "warning":
      return theme.colors.feedback.warning;

    case "error":
      return theme.colors.feedback.error;

    case "info":
      return theme.colors.feedback.info;

    case "primary":
    default:
      return theme.colors.text.primary;
  }
};
