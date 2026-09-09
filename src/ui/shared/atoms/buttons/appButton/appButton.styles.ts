import {
  StyleSheet,
  type TextStyle,
  type ViewStyle,
} from "react-native";

import type {
  AppTheme,
} from "../../../../../theme/types";

import type {
  AppButtonAppearance,
  AppButtonShape,
  AppButtonSize,
  AppButtonVariant,
} from "./appButton.types";

type ButtonColors = {
  backgroundColor: string;
  pressedBackgroundColor: string;
  borderColor: string;
  textColor: string;
  disabledBackgroundColor: string;
  disabledTextColor: string;
};

const getSoftBackground = (
  theme: AppTheme,
  variant: AppButtonVariant
): string => {
  switch (variant) {
    case "danger":
      return theme.colors.feedback.errorSurface;

    case "secondary":
      return theme.colors.feedback.warningSurface;

    case "ghost":
      return theme.colors.surface.subtle;

    case "primary":
    default:
      return theme.colors.feedback.infoSurface;
  }
};

export const getAppButtonColors = (
  theme: AppTheme,
  variant: AppButtonVariant,
  appearance: AppButtonAppearance
): ButtonColors => {
  const palette =
    theme.colors.button[variant];

  if (appearance === "outline") {
    return {
      backgroundColor: "transparent",

      pressedBackgroundColor:
        getSoftBackground(
          theme,
          variant
        ),

      borderColor: palette.border,
      textColor: palette.background,

      disabledBackgroundColor:
        "transparent",

      disabledTextColor:
        palette.disabledText,
    };
  }

  if (appearance === "soft") {
    return {
      backgroundColor:
        getSoftBackground(
          theme,
          variant
        ),

      pressedBackgroundColor:
        theme.colors.surface.subtle,

      borderColor: "transparent",

      textColor:
        variant === "ghost"
          ? palette.text
          : palette.background,

      disabledBackgroundColor:
        palette.disabledBackground,

      disabledTextColor:
        palette.disabledText,
    };
  }

  return {
    backgroundColor:
      palette.background,

    pressedBackgroundColor:
      palette.pressed,

    borderColor:
      palette.border,

    textColor:
      palette.text,

    disabledBackgroundColor:
      palette.disabledBackground,

    disabledTextColor:
      palette.disabledText,
  };
};

const getButtonHeight = (
  size: AppButtonSize
): number => {
  switch (size) {
    case "sm":
      return 40;

    case "lg":
      return 54;

    case "md":
    default:
      return 48;
  }
};

const getHorizontalPadding = (
  theme: AppTheme,
  size: AppButtonSize
): number => {
  switch (size) {
    case "sm":
      return theme.spacing.md;

    case "lg":
      return theme.spacing.xl;

    case "md":
    default:
      return theme.spacing.buttonPaddingHorizontal;
  }
};

const getRadius = (
  theme: AppTheme,
  shape: AppButtonShape
): number => {
  switch (shape) {
    case "square":
      return theme.radius.sm2x;

    case "circle":
    case "pill":
      return theme.radius.infinity;

    case "rounded":
    default:
      return theme.radius.md;
  }
};

export const createAppButtonStyles = (
  theme: AppTheme,
  size: AppButtonSize,
  shape: AppButtonShape
) => {
  const height =
    getButtonHeight(size);

  const radius =
    getRadius(theme, shape);

  const button: ViewStyle = {
    minHeight: height,

    minWidth:
      shape === "circle"
        ? height
        : undefined,

    width:
      shape === "circle"
        ? height
        : undefined,

    paddingHorizontal:
      shape === "circle"
        ? 0
        : getHorizontalPadding(
            theme,
            size
          ),

    borderRadius: radius,
    borderWidth: 1,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    gap: theme.spacing.sm,
  };

  const text: TextStyle = {
    fontSize:
      size === "sm"
        ? theme.typography.button.sm.fontSize
        : theme.typography.button.md.fontSize,

    lineHeight:
      size === "sm"
        ? theme.typography.button.sm.lineHeight
        : theme.typography.button.md.lineHeight,

    fontWeight: "700",
    textAlign: "center",
  };

  return StyleSheet.create({
    button,
    text,

    fullWidth: {
      width: "100%",
    },
  });
};
