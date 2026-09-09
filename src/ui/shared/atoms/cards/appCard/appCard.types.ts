import type { ReactNode } from "react";

import type {
  GestureResponderEvent,
  StyleProp,
  ViewStyle,
} from "react-native";

export type AppCardVariant =
  | "default"
  | "outlined"
  | "elevated"
  | "subtle"
  | "inverse";

export type AppCardPadding =
  | "none"
  | "sm"
  | "md"
  | "lg";

export interface AppCardProps {
  children: ReactNode;

  variant?: AppCardVariant;
  padding?: AppCardPadding;

  onPress?: (
    event: GestureResponderEvent
  ) => void;

  disabled?: boolean;

  accessibilityLabel?: string;

  style?: StyleProp<ViewStyle>;
}
