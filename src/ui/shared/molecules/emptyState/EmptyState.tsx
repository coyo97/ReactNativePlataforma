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
  AppButton,
  AppText,
} from "../../atoms";

type MaterialIconName =
  ComponentProps<
    typeof MaterialIcons
  >["name"];

type EmptyStateProps = {
  title: string;
  description?: string;

  iconName?: MaterialIconName;

  actionLabel?: string;
  onAction?: () => void;

  style?: StyleProp<ViewStyle>;
};

export default function EmptyState({
  title,
  description,

  iconName = "inbox",

  actionLabel,
  onAction,

  style,
}: EmptyStateProps) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        {
          width: "100%",

          alignItems: "center",

          gap: theme.spacing.sm,

          paddingVertical:
            theme.spacing.x3l,

          paddingHorizontal:
            theme.spacing.lg,
        },

        style,
      ]}
    >
      <View
        style={{
          width: 54,
          height: 54,

          borderRadius:
            theme.radius.infinity,

          alignItems: "center",
          justifyContent: "center",

          backgroundColor:
            theme.colors.surface.subtle,
        }}
      >
        <MaterialIcons
          name={iconName}
          size={28}
          color={
            theme.colors.icon.secondary
          }
        />
      </View>

      <AppText
        variant="labelLg"
        align="center"
      >
        {title}
      </AppText>

      {description ? (
        <AppText
          variant="bodySm"
          color="secondary"
          align="center"
        >
          {description}
        </AppText>
      ) : null}

      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          appearance="outline"
          onPress={onAction}
          style={{
            marginTop:
              theme.spacing.sm,
          }}
        />
      ) : null}
    </View>
  );
}
