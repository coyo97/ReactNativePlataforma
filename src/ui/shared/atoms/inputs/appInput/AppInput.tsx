import React, {
  useState,
} from "react";

import {
  TextInput,
  View,
} from "react-native";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import AppText from "../../text/AppText";

import {
  createAppInputStyles,
} from "./appInput.styles";

import type {
  AppInputProps,
} from "./appInput.types";

export default function AppInput({
  label,
  value,
  onChangeText,

  leftIcon,
  rightIcon,

  hint,
  error,

  disabled = false,

  multiline = false,
  editable = true,

  containerStyle,
  inputContainerStyle,
  inputStyle,

  onFocus,
  onBlur,

  placeholderTextColor,

  ...rest
}: AppInputProps) {
  const { theme } = useAppTheme();

  const [
    focused,
    setFocused,
  ] = useState(false);

  const styles =
    createAppInputStyles({
      theme,
      focused,
      hasError: Boolean(error),
      disabled,
      multiline,
    });

  return (
    <View
      style={[
        styles.wrapper,
        containerStyle,
      ]}
    >
      {label ? (
        <AppText
          variant="labelSm"
          style={styles.label}
        >
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.inputContainer,
          inputContainerStyle,
        ]}
      >
        {leftIcon ? (
          <View
            style={
              styles.leftIcon
            }
          >
            {leftIcon}
          </View>
        ) : null}

        <TextInput
          {...rest}
          value={value}
          onChangeText={
            onChangeText
          }
          multiline={multiline}
          editable={
            !disabled &&
            editable
          }
          placeholderTextColor={
            placeholderTextColor ||
            theme.colors.input.placeholder
          }
          selectionColor={
            theme.colors.input.focus
          }
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            inputStyle,
          ]}
        />

        {rightIcon ? (
          <View
            style={
              styles.rightIcon
            }
          >
            {rightIcon}
          </View>
        ) : null}
      </View>

      {error ? (
        <AppText
          variant="captionMd"
          color="error"
          style={styles.helper}
        >
          {error}
        </AppText>
      ) : hint ? (
        <AppText
          variant="captionMd"
          color="secondary"
          style={styles.helper}
        >
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
