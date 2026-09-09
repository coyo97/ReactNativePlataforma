import React from "react";

import {
  View,
} from "react-native";

import {
  Image,
} from "expo-image";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  SelectedMessageFile,
} from "../../../../../types/message";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppIconButton,
  AppText,
} from "../../../../shared/atoms";

type SelectedAttachmentPreviewProps = {
  file:
    SelectedMessageFile;

  disabled?: boolean;

  onRemove: () => void;
};

export default function SelectedAttachmentPreview({
  file,
  disabled = false,
  onRemove,
}: SelectedAttachmentPreviewProps) {
  const {
    theme,
  } = useAppTheme();

  const isImage =
    file.type.startsWith(
      "image/"
    );

  return (
    <View
      style={{
        flexDirection:
          "row",

        alignItems:
          "center",

        gap:
          theme.spacing.sm,

        padding:
          theme.spacing.sm,

        borderRadius:
          theme.radius.md,

        backgroundColor:
          theme.colors.surface
            .subtle,
      }}
    >
      {isImage ? (
        <Image
          source={{
            uri: file.uri,
          }}
          contentFit="cover"
          transition={120}
          style={{
            width: 64,
            height: 64,

            borderRadius:
              theme.radius.sm,

            backgroundColor:
              theme.colors.surface
                .screen,
          }}
        />
      ) : (
        <View
          style={{
            width: 54,
            height: 54,

            alignItems:
              "center",

            justifyContent:
              "center",

            borderRadius:
              theme.radius.sm,

            backgroundColor:
              theme.colors.surface
                .screen,
          }}
        >
          <MaterialIcons
            name="insert-drive-file"
            size={27}
            color={
              theme.colors.icon
                .secondary
            }
          />
        </View>
      )}

      <View
        style={{
          flex: 1,

          gap:
            theme.spacing.xs,
        }}
      >
        <AppText
          variant="labelSm"
          numberOfLines={1}
        >
          {file.name}
        </AppText>

        <AppText
          variant="captionMd"
          color="secondary"
        >
          {isImage
            ? "Imagen preparada para enviar"
            : "Archivo adjunto"}
        </AppText>

        {file.size ? (
          <AppText
            variant="captionMd"
            color="secondary"
          >
            {(
              file.size /
              1024
            ).toFixed(1)}{" "}
            KB
          </AppText>
        ) : null}
      </View>

      <AppIconButton
        iconName="close"
        accessibilityLabel="Quitar archivo"
        disabled={disabled}
        onPress={onRemove}
      />
    </View>
  );
}
