import React, {
  type ReactNode,
} from "react";

import {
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
  type AppCardVariant,
} from "../../atoms";

type FormSectionProps = {
  title: string;
  description?: string;

  children: ReactNode;

  variant?: AppCardVariant;

  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

export default function FormSection({
  title,
  description,

  children,

  variant = "outlined",

  style,
  contentStyle,
}: FormSectionProps) {
  const { theme } =
    useAppTheme();

  return (
    <AppCard
      variant={variant}
      style={[
        {
          gap: theme.spacing.md,
        },
        style,
      ]}
    >
      <View
        style={{
          gap: theme.spacing.xs,
        }}
      >
        <AppText variant="labelLg">
          {title}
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

      <View
        style={[
          {
            gap: theme.spacing.md,
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </AppCard>
  );
}
