import {
  StyleSheet,
} from "react-native";

import type {
  AppTheme,
} from "../../../../../theme/types";

type CreateInputStylesParams = {
  theme: AppTheme;
  focused: boolean;
  hasError: boolean;
  disabled: boolean;
  multiline: boolean;
};

export const createAppInputStyles = ({
  theme,
  focused,
  hasError,
  disabled,
  multiline,
}: CreateInputStylesParams) => {
  let borderColor =
    theme.colors.input.border;

  if (focused) {
    borderColor =
      theme.colors.input.focus;
  }

  if (hasError) {
    borderColor =
      theme.colors.input.error;
  }

  return StyleSheet.create({
    wrapper: {
      width: "100%",
      gap: theme.spacing.xs,

      opacity:
        disabled
          ? 0.65
          : 1,
    },

    label: {
      marginBottom:
        theme.spacing.xxs,
    },

    inputContainer: {
      width: "100%",

      minHeight:
        multiline
          ? 112
          : 48,

      flexDirection: "row",

      alignItems:
        multiline
          ? "flex-start"
          : "center",

      paddingHorizontal:
        theme.spacing.inputPaddingHorizontal,

      backgroundColor:
        disabled
          ? theme.colors.input.disabledBackground
          : theme.colors.input.background,

      borderWidth: 1,
      borderColor,

      borderRadius:
        theme.radius.md,
    },

    input: {
      flex: 1,

      minHeight:
        multiline
          ? 110
          : 46,

      paddingVertical:
        theme.spacing.inputPaddingVertical,

      color:
        disabled
          ? theme.colors.input.disabledText
          : theme.colors.input.text,

      fontSize:
        theme.typography.body.md.fontSize,

      lineHeight:
        theme.typography.body.md.lineHeight,

      textAlignVertical:
        multiline
          ? "top"
          : "center",
    },

    leftIcon: {
      minHeight: 46,

      alignItems: "center",
      justifyContent:
        multiline
          ? "flex-start"
          : "center",

      paddingTop:
        multiline
          ? theme.spacing.inputPaddingVertical
          : 0,

      marginRight:
        theme.spacing.sm,
    },

    rightIcon: {
      minHeight: 46,

      alignItems: "center",
      justifyContent:
        multiline
          ? "flex-start"
          : "center",

      paddingTop:
        multiline
          ? theme.spacing.inputPaddingVertical
          : 0,

      marginLeft:
        theme.spacing.sm,
    },

    helper: {
      marginTop:
        theme.spacing.xxs,
    },
  });
};
