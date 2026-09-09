import type {
  ReactNode,
} from "react";

import type {
  PressableProps,
  StyleProp,
  TextStyle,
  ViewStyle,
} from "react-native";

export type AppButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger";

export type AppButtonAppearance =
  | "solid"
  | "outline"
  | "soft";

export type AppButtonSize =
  | "sm"
  | "md"
  | "lg";

export type AppButtonShape =
  | "rounded"
  | "square"
  | "pill"
  | "circle";

export interface AppButtonProps
  extends Omit<
    PressableProps,
    "children" | "style"
  > {
  label?: string;
  children?: ReactNode;

  leftIcon?: ReactNode;
  rightIcon?: ReactNode;

  variant?: AppButtonVariant;
  appearance?: AppButtonAppearance;
  size?: AppButtonSize;
  shape?: AppButtonShape;

  loading?: boolean;
  fullWidth?: boolean;

  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}
