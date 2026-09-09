import React from "react";

import {
  Alert,
  Image,
  Linking,
  Pressable,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  Publication,
} from "../../../../../types/publication";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppText,
} from "../../../../shared/atoms";

type PublicationFileProps = {
  publication: Publication;

  baseUrl: string;
};

function resolveFileUrl(
  baseUrl: string,
  filePath: string
): string {
  if (
    /^https?:\/\//i.test(
      filePath
    )
  ) {
    return filePath;
  }

  const normalizedBase =
    baseUrl.replace(
      /\/+$/,
      ""
    );

  const normalizedPath =
    filePath
      .replace(/\\/g, "/")
      .replace(/^\/+/, "");

  return `${normalizedBase}/${normalizedPath}`;
}

function getExtension(
  filePath: string
): string {
  const cleanPath =
    filePath.split("?")[0];

  const parts =
    cleanPath.split(".");

  return parts.length > 1
    ? parts[
        parts.length - 1
      ].toLowerCase()
    : "";
}

function isImageFile(
  fileType: string,
  filePath: string
): boolean {
  if (
    fileType
      .toLowerCase()
      .startsWith("image/")
  ) {
    return true;
  }

  return [
    "jpg",
    "jpeg",
    "png",
    "gif",
    "webp",
  ].includes(
    getExtension(filePath)
  );
}

function getFileIcon(
  fileType: string,
  filePath: string
):
  | "picture-as-pdf"
  | "videocam"
  | "audio-file"
  | "description" {
  const normalizedType =
    fileType.toLowerCase();

  const extension =
    getExtension(filePath);

  if (
    normalizedType.includes(
      "pdf"
    ) ||
    extension === "pdf"
  ) {
    return "picture-as-pdf";
  }

  if (
    normalizedType.startsWith(
      "video/"
    )
  ) {
    return "videocam";
  }

  if (
    normalizedType.startsWith(
      "audio/"
    )
  ) {
    return "audio-file";
  }

  return "description";
}

export default function PublicationFile({
  publication,
  baseUrl,
}: PublicationFileProps) {
  const { theme } =
    useAppTheme();

  const filePath =
    publication.filePath;

  if (!filePath) {
    return null;
  }

  const fileType =
    publication.fileType ||
    "";

  const fileUrl =
    resolveFileUrl(
      baseUrl,
      filePath
    );

  const openFile = async () => {
    try {
      const supported =
        await Linking.canOpenURL(
          fileUrl
        );

      if (!supported) {
        throw new Error(
          "El dispositivo no puede abrir este archivo."
        );
      }

      await Linking.openURL(
        fileUrl
      );
    } catch (
      openError: any
    ) {
      Alert.alert(
        "No se pudo abrir",

        openError?.message ||
          "No fue posible abrir el archivo."
      );
    }
  };

  if (
    isImageFile(
      fileType,
      filePath
    )
  ) {
    return (
      <Pressable
        accessibilityRole="imagebutton"
        accessibilityLabel={`Abrir imagen de ${publication.title}`}
        onPress={() => {
          void openFile();
        }}
        style={({
          pressed,
        }) => ({
          overflow: "hidden",

          borderRadius:
            theme.radius.md,

          opacity:
            pressed
              ? 0.88
              : 1,

          backgroundColor:
            theme.colors.surface
              .subtle,
        })}
      >
        <Image
          source={{
            uri: fileUrl,
          }}
          resizeMode="cover"
          style={{
            width: "100%",
            aspectRatio: 16 / 10,
          }}
        />
      </Pressable>
    );
  }

  return (
    <AppCard
      variant="subtle"
      style={{
        flexDirection: "row",
        alignItems: "center",

        gap:
          theme.spacing.md,
      }}
    >
      <View
        style={{
          width: 48,
          height: 48,

          alignItems: "center",
          justifyContent:
            "center",

          borderRadius:
            theme.radius.md,

          backgroundColor:
            theme.colors.surface
              .card,
        }}
      >
        <MaterialIcons
          name={getFileIcon(
            fileType,
            filePath
          )}
          size={26}
          color={
            theme.colors.text
              .accent
          }
        />
      </View>

      <View
        style={{
          flex: 1,
          gap:
            theme.spacing.xs,
        }}
      >
        <AppText
          variant="labelMd"
          numberOfLines={2}
        >
          {publication.fileName ||
            filePath
              .split("/")
              .pop() ||
            "Archivo adjunto"}
        </AppText>

        <AppText
          variant="captionMd"
          color="secondary"
        >
          {fileType ||
            "Archivo"}
        </AppText>
      </View>

      <AppButton
        label="Abrir"
        size="sm"
        appearance="outline"
        onPress={() => {
          void openFile();
        }}
      />
    </AppCard>
  );
}
