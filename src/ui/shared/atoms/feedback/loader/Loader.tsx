import React from "react";

import {
  ActivityIndicator,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import AppText from "../../text/AppText";

type LoaderProps = {
  label?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function Loader({
  label = "Cargando...",
  compact = false,
  style,
}: LoaderProps) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        {
          width: "100%",

          alignItems: "center",
          justifyContent: "center",

          gap: theme.spacing.sm,

          paddingVertical: compact
            ? theme.spacing.md
            : theme.spacing.x3l,
        },

        style,
      ]}
    >
      <ActivityIndicator
        color={
          theme.colors.brand.primary
        }
      />

      {label ? (
        <AppText
          variant="bodySm"
          color="secondary"
          align="center"
        >
          {label}
        </AppText>
      ) : null}
    </View>
  );
}
