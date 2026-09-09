import React from "react";

import {
  Switch,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppCard,
  AppText,
} from "../../atoms";

type ToggleFieldProps = {
  label: string;
  description?: string;

  value: boolean;

  onValueChange: (
    value: boolean
  ) => void;

  disabled?: boolean;

  style?: StyleProp<ViewStyle>;
};

export default function ToggleField({
  label,
  description,

  value,
  onValueChange,

  disabled = false,

  style,
}: ToggleFieldProps) {
  const { theme } = useAppTheme();

  return (
    <AppCard
      variant="subtle"
      style={[
        {
          flexDirection: "row",
          alignItems: "center",

          gap: theme.spacing.md,

          opacity: disabled ? 0.6 : 1,
        },

        style,
      ]}
    >
      <View
        style={{
          flex: 1,
          gap: theme.spacing.xs,
        }}
      >
        <AppText variant="labelMd">
          {label}
        </AppText>

        {description ? (
          <AppText
            variant="bodySm"
            color="secondary"
          >
            {description}
          </AppText>
        ) : null}
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        accessibilityLabel={label}
        trackColor={{
          false:
            theme.colors.border.strong,

          true:
            theme.colors.brand.primary,
        }}
        thumbColor={
          theme.colors.surface.card
        }
      />
    </AppCard>
  );
}
