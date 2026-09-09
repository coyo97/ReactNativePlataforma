import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Image,
  Pressable,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import AppText from "../text/AppText";

type AppAvatarProps = {
  name?: string;
  uri?: string;

  size?: number;

  onPress?: () => void;

  disabled?: boolean;

  style?: StyleProp<ViewStyle>;
};

function getInitials(
  name?: string
): string {
  const words =
    name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean) ??
    [];

  if (!words.length) {
    return "?";
  }

  if (words.length === 1) {
    return words[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return `${words[0][0]}${
    words[
      words.length - 1
    ][0]
  }`.toUpperCase();
}

export default function AppAvatar({
  name,
  uri,

  size = 42,

  onPress,

  disabled = false,

  style,
}: AppAvatarProps) {
  const { theme } =
    useAppTheme();

  const [
    imageFailed,
    setImageFailed,
  ] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [uri]);

  const initials =
    useMemo(
      () =>
        getInitials(name),
      [name]
    );

  const content = (
    <View
      style={[
        {
          width: size,
          height: size,

          overflow: "hidden",

          alignItems: "center",
          justifyContent: "center",

          borderRadius:
            theme.radius.infinity,

          borderWidth: 1,

          borderColor:
            theme.colors.border
              .default,

          backgroundColor:
            theme.colors.surface
              .subtle,
        },

        style,
      ]}
    >
      {uri &&
      !imageFailed ? (
        <Image
          source={{
            uri,
          }}
          resizeMode="cover"
          onError={() => {
            setImageFailed(true);
          }}
          style={{
            width: "100%",
            height: "100%",
          }}
        />
      ) : (
        <AppText
          variant="labelSm"
          color="accent"
        >
          {initials}
        </AppText>
      )}
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        name
          ? `Abrir perfil de ${name}`
          : "Abrir perfil"
      }
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        opacity:
          disabled
            ? 0.5
            : pressed
              ? 0.75
              : 1,
      })}
    >
      {content}
    </Pressable>
  );
}
