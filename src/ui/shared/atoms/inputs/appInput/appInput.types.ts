import type {
  ReactNode,
} from "react";

import type {
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from "react-native";

export interface AppInputProps
  extends Omit<
    TextInputProps,
    "value" | "onChangeText" | "style"
  > {
  label?: string;
  value: string;

  onChangeText: (
    value: string
  ) => void;

  leftIcon?: ReactNode;
  rightIcon?: ReactNode;

  hint?: string;
  error?: string;

  disabled?: boolean;

  containerStyle?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}
