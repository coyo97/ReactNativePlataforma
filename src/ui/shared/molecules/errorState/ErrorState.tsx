import React from "react";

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

type ErrorStateProps = {
  title?: string;
  message: string;

  retryLabel?: string;
  onRetry?: () => void;

  style?: StyleProp<ViewStyle>;
};

export default function ErrorState({
  title = "Ocurrió un error",
  message,

  retryLabel = "Reintentar",
  onRetry,

  style,
}: ErrorStateProps) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        {
          width: "100%",

          alignItems: "center",

          gap: theme.spacing.sm,

          padding:
            theme.spacing.xl,

          borderWidth: 1,

          borderColor:
            theme.colors.feedback.error,

          borderRadius:
            theme.radius.md2x,

          backgroundColor:
            theme.colors.feedback
              .errorSurface,
        },

        style,
      ]}
    >
      <MaterialIcons
        name="error-outline"
        size={30}
        color={
          theme.colors.feedback.error
        }
      />

      <AppText
        variant="labelLg"
        color="error"
        align="center"
      >
        {title}
      </AppText>

      <AppText
        variant="bodySm"
        color="secondary"
        align="center"
      >
        {message}
      </AppText>

      {onRetry ? (
        <AppButton
          label={retryLabel}
          variant="danger"
          appearance="outline"
          onPress={onRetry}
          style={{
            marginTop:
              theme.spacing.sm,
          }}
        />
      ) : null}
    </View>
  );
}
