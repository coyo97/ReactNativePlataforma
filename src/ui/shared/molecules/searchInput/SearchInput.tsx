import React, {
  useState,
} from "react";

import {
  ActivityIndicator,
  TextInput,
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
  AppIconButton,
} from "../../atoms";

type SearchInputProps = {
  value: string;

  onChangeText: (
    value: string
  ) => void;

  onSubmit?: (
    value: string
  ) => void;

  onClear?: () => void;

  placeholder?: string;

  loading?: boolean;
  disabled?: boolean;

  style?:
    StyleProp<ViewStyle>;
};

export default function SearchInput({
  value,

  onChangeText,
  onSubmit,
  onClear,

  placeholder =
    "Buscar...",

  loading = false,
  disabled = false,

  style,
}: SearchInputProps) {
  const { theme } =
    useAppTheme();

  const [
    focused,
    setFocused,
  ] = useState(false);

  const clear = () => {
    onChangeText("");
    onClear?.();
  };

  return (
    <View
      style={[
        {
          width: "100%",

          minHeight: 48,

          flexDirection: "row",
          alignItems: "center",

          gap:
            theme.spacing.sm,

          paddingLeft:
            theme.spacing.md,

          paddingRight:
            theme.spacing.xs,

          borderWidth: focused
            ? 2
            : 1,

          borderColor: focused
            ? theme.colors.border
                .focus
            : theme.colors.border
                .default,

          borderRadius:
            theme.radius.md,

          backgroundColor:
            theme.colors.surface
              .card,

          opacity:
            disabled
              ? 0.55
              : 1,
        },

        style,
      ]}
    >
      <MaterialIcons
        name="search"
        size={22}
        color={
          focused
            ? theme.colors.text
                .accent
            : theme.colors.text
                .secondary
        }
      />

      <TextInput
        value={value}
        onChangeText={
          onChangeText
        }
        editable={!disabled}
        placeholder={
          placeholder
        }
        placeholderTextColor={
          theme.colors.text
            .muted
        }
        returnKeyType="search"
        autoCorrect={false}
        onFocus={() =>
          setFocused(true)
        }
        onBlur={() =>
          setFocused(false)
        }
        onSubmitEditing={() => {
          onSubmit?.(
            value.trim()
          );
        }}
        style={{
          flex: 1,

          paddingVertical:
            theme.spacing.sm,

          color:
            theme.colors.text
              .primary,

          fontSize: 15,
        }}
      />

      {loading ? (
        <View
          style={{
            width: 40,
            height: 40,

            alignItems: "center",
            justifyContent:
              "center",
          }}
        >
          <ActivityIndicator
            size="small"
          />
        </View>
      ) : value ? (
        <AppIconButton
          iconName="close"
          accessibilityLabel="Limpiar búsqueda"
          size={36}
          iconSize={20}
          disabled={disabled}
          onPress={clear}
        />
      ) : null}
    </View>
  );
}
