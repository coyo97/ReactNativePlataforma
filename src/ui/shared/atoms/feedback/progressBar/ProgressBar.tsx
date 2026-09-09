import React from "react";

import {
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import AppText from "../../text/AppText";

type ProgressBarProps = {
  value: number;

  label?: string;
  showPercentage?: boolean;

  style?: StyleProp<ViewStyle>;
};

export default function ProgressBar({
  value,
  label,
  showPercentage = true,
  style,
}: ProgressBarProps) {
  const { theme } = useAppTheme();

  const normalizedValue = Math.max(
    0,
    Math.min(100, value)
  );

  return (
    <View
      style={[
        {
          width: "100%",
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      {label || showPercentage ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: theme.spacing.md,
          }}
        >
          {label ? (
            <AppText variant="labelSm">
              {label}
            </AppText>
          ) : (
            <View />
          )}

          {showPercentage ? (
            <AppText
              variant="captionMd"
              color="secondary"
            >
              {Math.round(normalizedValue)}%
            </AppText>
          ) : null}
        </View>
      ) : null}

      <View
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: normalizedValue,
        }}
        style={{
          width: "100%",
          height: 10,
          overflow: "hidden",

          borderWidth: 1,
          borderColor: theme.colors.border.default,

          borderRadius: theme.radius.infinity,

          backgroundColor:
            theme.colors.surface.subtle,
        }}
      >
        <View
          style={{
            width: `${normalizedValue}%`,
            height: "100%",

            borderRadius: theme.radius.infinity,

            backgroundColor:
              theme.colors.brand.primary,
          }}
        />
      </View>
    </View>
  );
}
