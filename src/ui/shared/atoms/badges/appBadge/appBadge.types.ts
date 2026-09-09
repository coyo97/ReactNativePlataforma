import type {
  ReactNode,
} from "react";

import type {
  StyleProp,
  TextStyle,
  ViewStyle,
} from "react-native";

export type AppBadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "accent";

export type AppBadgeSize =
  | "sm"
  | "md";

export type AppBadgeProps = {
  label?: string;
  children?: ReactNode;

  variant?: AppBadgeVariant;
  size?: AppBadgeSize;

  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};
