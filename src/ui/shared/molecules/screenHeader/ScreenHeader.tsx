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
  AppText,
} from "../../atoms";

type ScreenHeaderProps = {
  title: string;
  description?: string;

  left?: ReactNode;
  right?: ReactNode;

  style?: StyleProp<ViewStyle>;
};

export default function ScreenHeader({
  title,
  description,
  left,
  right,
  style,
}: ScreenHeaderProps) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        {
          width: "100%",
          gap: theme.spacing.xs,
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
        {left}

        <View style={{ flex: 1 }}>
          <AppText variant="h3">
            {title}
          </AppText>
        </View>

        {right}
      </View>

      {description ? (
        <AppText
          variant="bodySm"
          color="secondary"
        >
          {description}
        </AppText>
      ) : null}
    </View>
  );
}
