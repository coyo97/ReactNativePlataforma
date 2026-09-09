import React from "react";

import {
  Pressable,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../atoms";

export type SegmentedControlOption<
  T extends string
> = {
  label: string;
  value: T;
  disabled?: boolean;
};

type SegmentedControlProps<
  T extends string
> = {
  value: T;

  options:
    SegmentedControlOption<T>[];

  onChange: (value: T) => void;

  disabled?: boolean;

  style?: StyleProp<ViewStyle>;
};

export default function SegmentedControl<
  T extends string
>({
  value,
  options,
  onChange,
  disabled = false,
  style,
}: SegmentedControlProps<T>) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        {
          width: "100%",

          flexDirection: "row",

          padding:
            theme.spacing.xs,

          gap: theme.spacing.xs,

          borderWidth: 1,

          borderColor:
            theme.colors.border.default,

          borderRadius:
            theme.radius.md,

          backgroundColor:
            theme.colors.surface.subtle,

          opacity: disabled
            ? 0.6
            : 1,
        },

        style,
      ]}
    >
      {options.map((option) => {
        const selected =
          option.value === value;

        const optionDisabled =
          disabled ||
          option.disabled === true;

        return (
          <Pressable
            key={option.value}
            onPress={() =>
              onChange(option.value)
            }
            disabled={optionDisabled}
            accessibilityRole="button"
            accessibilityState={{
              selected,
              disabled: optionDisabled,
            }}
            style={({ pressed }) => ({
              flex: 1,

              minHeight: 42,

              alignItems: "center",
              justifyContent: "center",

              paddingHorizontal:
                theme.spacing.md,

              borderRadius:
                theme.radius.sm4x,

              backgroundColor: selected
                ? theme.colors.button
                    .primary.background
                : pressed
                  ? theme.colors.surface
                      .card
                  : "transparent",

              opacity: optionDisabled
                ? 0.5
                : 1,
            })}
          >
            <AppText
              variant="labelSm"
              align="center"
              style={{
                color: selected
                  ? theme.colors.button
                      .primary.text
                  : theme.colors.text
                      .primary,
              }}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
