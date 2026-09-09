import React, {
  type ComponentProps,
} from "react";

import {
  Pressable,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../atoms";

type MaterialIconName =
  ComponentProps<
    typeof MaterialIcons
  >["name"];

export type OptionCardItem<
  T extends string
> = {
  value: T;
  label: string;

  description?: string;
  iconName?: MaterialIconName;

  disabled?: boolean;
};

type OptionCardGroupProps<
  T extends string
> = {
  value: T;

  options:
    OptionCardItem<T>[];

  onChange: (
    value: T
  ) => void;

  direction?:
    | "row"
    | "column";

  disabled?: boolean;

  style?: StyleProp<ViewStyle>;
};

export default function OptionCardGroup<
  T extends string
>({
  value,
  options,
  onChange,

  direction = "column",

  disabled = false,

  style,
}: OptionCardGroupProps<T>) {
  const { theme } =
    useAppTheme();

  return (
    <View
      style={[
        {
          width: "100%",

          flexDirection:
            direction === "row"
              ? "row"
              : "column",

          flexWrap:
            direction === "row"
              ? "wrap"
              : "nowrap",

          gap:
            theme.spacing.sm,
        },

        style,
      ]}
    >
      {options.map(
        (option) => {
          const selected =
            value ===
            option.value;

          const optionDisabled =
            disabled ||
            option.disabled === true;

          return (
            <Pressable
              key={
                option.value
              }
              onPress={() => {
                onChange(
                  option.value
                );
              }}
              disabled={
                optionDisabled
              }
              accessibilityRole="button"
              accessibilityState={{
                selected,
                disabled:
                  optionDisabled,
              }}
              accessibilityLabel={
                option.label
              }
              style={({
                pressed,
              }) => ({
                flex:
                  direction ===
                  "row"
                    ? 1
                    : undefined,

                minWidth:
                  direction ===
                  "row"
                    ? 140
                    : undefined,

                width:
                  direction ===
                  "column"
                    ? "100%"
                    : undefined,

                minHeight: 58,

                flexDirection:
                  "row",

                alignItems:
                  "center",

                gap:
                  theme.spacing.md,

                padding:
                  theme.spacing.md,

                borderWidth:
                  selected
                    ? 2
                    : 1,

                borderColor:
                  selected
                    ? theme.colors
                        .border
                        .focus
                    : theme.colors
                        .border
                        .default,

                borderRadius:
                  theme.radius.md,

                backgroundColor:
                  selected
                    ? theme.colors
                        .feedback
                        .infoSurface
                    : pressed
                      ? theme.colors
                          .surface
                          .subtle
                      : theme.colors
                          .surface
                          .card,

                opacity:
                  optionDisabled
                    ? 0.5
                    : 1,
              })}
            >
              {option.iconName ? (
                <View
                  style={{
                    width: 40,
                    height: 40,

                    alignItems:
                      "center",

                    justifyContent:
                      "center",

                    borderRadius:
                      theme.radius.md,

                    backgroundColor:
                      selected
                        ? theme.colors
                            .brand
                            .primary
                        : theme.colors
                            .surface
                            .subtle,
                  }}
                >
                  <MaterialIcons
                    name={
                      option.iconName
                    }
                    size={22}
                    color={
                      selected
                        ? theme.colors
                            .text
                            .inverse
                        : theme.colors
                            .icon
                            .secondary
                    }
                  />
                </View>
              ) : null}

              <View
                style={{
                  flex: 1,

                  gap:
                    theme.spacing
                      .xxs,
                }}
              >
                <AppText
                  variant="labelSm"
                  style={{
                    color:
                      selected
                        ? theme.colors
                            .text
                            .accent
                        : theme.colors
                            .text
                            .primary,
                  }}
                >
                  {option.label}
                </AppText>

                {option.description ? (
                  <AppText
                    variant="captionMd"
                    color="secondary"
                  >
                    {
                      option.description
                    }
                  </AppText>
                ) : null}
              </View>

              <MaterialIcons
                name={
                  selected
                    ? "radio-button-checked"
                    : "radio-button-unchecked"
                }
                size={22}
                color={
                  selected
                    ? theme.colors
                        .brand
                        .primary
                    : theme.colors
                        .icon
                        .secondary
                }
              />
            </Pressable>
          );
        }
      )}
    </View>
  );
}
