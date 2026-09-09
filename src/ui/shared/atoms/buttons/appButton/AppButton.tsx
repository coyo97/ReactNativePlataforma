import React from "react";

import {
  ActivityIndicator,
  Pressable,
  View,
} from "react-native";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import AppText from "../../text/AppText";

import {
  createAppButtonStyles,
  getAppButtonColors,
} from "./appButton.styles";

import type {
  AppButtonProps,
} from "./appButton.types";

export default function AppButton({
  label,
  children,

  leftIcon,
  rightIcon,

  variant = "primary",
  appearance = "solid",
  size = "md",
  shape = "rounded",

  loading = false,
  fullWidth = false,

  disabled = false,

  style,
  textStyle,

  accessibilityLabel,

  ...rest
}: AppButtonProps) {
  const { theme } = useAppTheme();

  const styles =
    createAppButtonStyles(
      theme,
      size,
      shape
    );

  const colors =
    getAppButtonColors(
      theme,
      variant,
      appearance
    );

  const isDisabled =
    disabled || loading;

  const content =
    children ?? label;

  return (
    <Pressable
      {...rest}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ||
        label
      }
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
      style={({ pressed }) => [
        styles.button,

        {
          backgroundColor:
            isDisabled
              ? colors.disabledBackgroundColor
              : pressed
                ? colors.pressedBackgroundColor
                : colors.backgroundColor,

          borderColor:
            isDisabled
              ? colors.disabledBackgroundColor
              : colors.borderColor,

          opacity:
            pressed && !isDisabled
              ? 0.92
              : 1,
        },

        fullWidth &&
          styles.fullWidth,

        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={
            colors.disabledTextColor
          }
        />
      ) : (
        <>
          {leftIcon ? (
            <View>
              {leftIcon}
            </View>
          ) : null}

          {typeof content === "string" ||
          typeof content === "number" ? (
            <AppText
              variant={
                size === "sm"
                  ? "buttonSm"
                  : "buttonMd"
              }
              style={[
                styles.text,

                {
                  color:
                    isDisabled
                      ? colors.disabledTextColor
                      : colors.textColor,
                },

                textStyle,
              ]}
            >
              {content}
            </AppText>
          ) : (
            content
          )}

          {rightIcon ? (
            <View>
              {rightIcon}
            </View>
          ) : null}
        </>
      )}
    </Pressable>
  );
}
