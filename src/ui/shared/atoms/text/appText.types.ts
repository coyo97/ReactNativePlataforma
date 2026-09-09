import type {
  StyleProp,
  TextProps,
  TextStyle,
} from "react-native";

export type AppTextVariant =
  | "h1"
  | "h2"
  | "h3"
  | "bodyXl"
  | "bodyLg"
  | "bodyMd"
  | "bodySm"
  | "bodyXs"
  | "labelLg"
  | "labelMd"
  | "labelSm"
  | "labelXs"
  | "buttonMd"
  | "buttonSm"
  | "captionMd"
  | "captionSm";

export type AppTextColor =
  | "primary"
  | "secondary"
  | "muted"
  | "inverse"
  | "accent"
  | "success"
  | "warning"
  | "error"
  | "info";

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  color?: AppTextColor;

  align?:
    | "auto"
    | "left"
    | "right"
    | "center"
    | "justify";

  children?: React.ReactNode;
  style?: StyleProp<TextStyle>;
}
