import React from "react";

import {
  Text,
} from "react-native";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  getAppTextColor,
  getAppTextVariantStyle,
} from "./appText.styles";

import type {
  AppTextProps,
} from "./appText.types";

export default function AppText({
  variant = "bodyMd",
  color = "primary",
  align = "auto",
  children,
  style,
  ...rest
}: AppTextProps) {
  const { theme } = useAppTheme();

  return (
    <Text
      {...rest}
      style={[
        getAppTextVariantStyle(
          theme,
          variant
        ),

        {
          color: getAppTextColor(
            theme,
            color
          ),

          textAlign: align,
        },

        style,
      ]}
    >
      {children}
    </Text>
  );
}
