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
  AppText,
} from "../../atoms";

type MaterialIconName =
  ComponentProps<
    typeof MaterialIcons
  >["name"];

export type InfoCalloutVariant =
  | "info"
  | "success"
  | "warning"
  | "error"
  | "neutral";

type InfoCalloutProps = {
  title?: string;
  message: string;

  variant?: InfoCalloutVariant;
  iconName?: MaterialIconName;

  style?: StyleProp<ViewStyle>;
};

export default function InfoCallout({
  title,
  message,

  variant = "info",
  iconName,

  style,
}: InfoCalloutProps) {
  const { theme } =
    useAppTheme();

  const metadata = (() => {
    switch (variant) {
      case "success":
        return {
          color:
            theme.colors
              .feedback
              .success,

          backgroundColor:
            theme.colors
              .feedback
              .successSurface,

          defaultIcon:
            "check-circle-outline" as const,
        };

      case "warning":
        return {
          color:
            theme.colors
              .feedback
              .warning,

          backgroundColor:
            theme.colors
              .feedback
              .warningSurface,

          defaultIcon:
            "warning-amber" as const,
        };

      case "error":
        return {
          color:
            theme.colors
              .feedback
              .error,

          backgroundColor:
            theme.colors
              .feedback
              .errorSurface,

          defaultIcon:
            "error-outline" as const,
        };

      case "neutral":
        return {
          color:
            theme.colors
              .text
              .secondary,

          backgroundColor:
            theme.colors
              .surface
              .subtle,

          defaultIcon:
            "info-outline" as const,
        };

      case "info":
      default:
        return {
          color:
            theme.colors
              .feedback
              .info,

          backgroundColor:
            theme.colors
              .feedback
              .infoSurface,

          defaultIcon:
            "info-outline" as const,
        };
    }
  })();

  return (
    <View
      style={[
        {
          width: "100%",

          flexDirection:
            "row",

          alignItems:
            "flex-start",

          gap:
            theme.spacing.md,

          padding:
            theme.spacing.md,

          borderWidth: 1,

          borderColor:
            metadata.color,

          borderRadius:
            theme.radius.md,

          backgroundColor:
            metadata.backgroundColor,
        },

        style,
      ]}
    >
      <MaterialIcons
        name={
          iconName ||
          metadata.defaultIcon
        }
        size={22}
        color={
          metadata.color
        }
      />

      <View
        style={{
          flex: 1,

          gap:
            theme.spacing.xs,
        }}
      >
        {title ? (
          <AppText
            variant="labelSm"
            style={{
              color:
                metadata.color,
            }}
          >
            {title}
          </AppText>
        ) : null}

        <AppText
          variant="bodySm"
          style={{
            color:
              theme.colors
                .text
                .primary,
          }}
        >
          {message}
        </AppText>
      </View>
    </View>
  );
}
