import React, {
  type ComponentProps,
} from "react";

import {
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
  AppCard,
  AppText,
} from "../../atoms";

type MaterialIconName =
  ComponentProps<
    typeof MaterialIcons
  >["name"];

export type ActionCardVariant =
  | "primary"
  | "surface"
  | "subtle";

type ActionCardProps = {
  title: string;
  description?: string;
  actionLabel?: string;

  iconName?: MaterialIconName;

  variant?: ActionCardVariant;

  onPress: () => void;

  disabled?: boolean;

  style?: StyleProp<ViewStyle>;
};

export default function ActionCard({
  title,
  description,
  actionLabel,

  iconName = "arrow-forward",

  variant = "surface",

  onPress,
  disabled = false,

  style,
}: ActionCardProps) {
  const { theme } = useAppTheme();

  const isPrimary =
    variant === "primary";

  const isSubtle =
    variant === "subtle";

  const backgroundColor = isPrimary
    ? theme.colors.button.primary
        .background
    : isSubtle
      ? theme.colors.surface.subtle
      : theme.colors.surface.card;

  const borderColor = isPrimary
    ? theme.colors.button.primary.border
    : theme.colors.border.default;

  const primaryTextColor = isPrimary
    ? theme.colors.button.primary.text
    : theme.colors.text.primary;

  const secondaryTextColor = isPrimary
    ? theme.colors.button.primary.text
    : theme.colors.text.secondary;

  const iconColor = isPrimary
    ? theme.colors.button.primary.text
    : theme.colors.icon.accent;

  return (
    <AppCard
      variant={
        variant === "surface"
          ? "elevated"
          : "outlined"
      }
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={title}
      style={[
        {
          backgroundColor,
          borderColor,
        },

        style,
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",

          gap: theme.spacing.md,
        }}
      >
        <View
          style={{
            width: 46,
            height: 46,

            borderRadius:
              theme.radius.md,

            alignItems: "center",
            justifyContent: "center",

            backgroundColor: isPrimary
              ? "rgba(255,255,255,0.14)"
              : theme.colors.surface
                  .subtle,
          }}
        >
          <MaterialIcons
            name={iconName}
            size={25}
            color={iconColor}
          />
        </View>

        <View
          style={{
            flex: 1,
            gap: theme.spacing.xs,
          }}
        >
          <AppText
            variant="labelLg"
            style={{
              color:
                primaryTextColor,
            }}
          >
            {title}
          </AppText>

          {description ? (
            <AppText
              variant="bodySm"
              style={{
                color:
                  secondaryTextColor,

                opacity: isPrimary
                  ? 0.88
                  : 1,
              }}
            >
              {description}
            </AppText>
          ) : null}

          {actionLabel ? (
            <AppText
              variant="labelSm"
              style={{
                color:
                  primaryTextColor,

                marginTop:
                  theme.spacing.xs,
              }}
            >
              {actionLabel}
            </AppText>
          ) : null}
        </View>

        <MaterialIcons
          name="chevron-right"
          size={24}
          color={iconColor}
        />
      </View>
    </AppCard>
  );
}
