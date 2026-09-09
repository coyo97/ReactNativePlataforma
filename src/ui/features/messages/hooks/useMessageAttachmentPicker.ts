import {
  useState,
} from "react";

import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";

import type {
  SelectedMessageFile,
} from "../../../../types/message";

function imageAssetToFile(
  asset: ImagePicker.ImagePickerAsset,
  source: "camera" | "gallery"
): SelectedMessageFile {
  const type =
    asset.mimeType ||
    "image/jpeg";

  const extension =
    type.includes("png")
      ? "png"
      : type.includes("webp")
        ? "webp"
        : "jpg";

  return {
    uri:
      asset.uri,

    name:
      asset.fileName ||
      `${source}-${Date.now()}.${extension}`,

    type,

    size:
      asset.fileSize,
  };
}

export function useMessageAttachmentPicker() {
  const [
    file,
    setFile,
  ] =
    useState<SelectedMessageFile | null>(
      null
    );

  const [
    imageToEdit,
    setImageToEdit,
  ] =
    useState<SelectedMessageFile | null>(
      null
    );

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState<string | null>(
      null
    );

  const selectDocument =
    async () => {
      try {
        const result =
          await DocumentPicker.getDocumentAsync({
            multiple: false,

            copyToCacheDirectory:
              true,
          });

        if (
          result.canceled ||
          !result.assets.length
        ) {
          return;
        }

        const asset =
          result.assets[0];

        setFile({
          uri:
            asset.uri,

          name:
            asset.name,

          type:
            asset.mimeType ||
            "application/octet-stream",

          size:
            asset.size,
        });

        setImageToEdit(
          null
        );

        setErrorMessage(
          null
        );
      } catch (
        error: any
      ) {
        setErrorMessage(
          error?.message ||
            "No se pudo seleccionar el archivo."
        );
      }
    };

  const selectImageFromGallery =
    async () => {
      try {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (
          !permission.granted
        ) {
          setErrorMessage(
            "Debes permitir el acceso a tus imágenes."
          );

          return;
        }

        const result =
          await ImagePicker.launchImageLibraryAsync({
            mediaTypes: [
              "images",
            ],

            allowsEditing:
              false,

            quality: 1,

            allowsMultipleSelection:
              false,
          });

        if (
          result.canceled ||
          !result.assets.length
        ) {
          return;
        }

        setImageToEdit(
          imageAssetToFile(
            result.assets[0],
            "gallery"
          )
        );

        setErrorMessage(
          null
        );
      } catch (
        error: any
      ) {
        setErrorMessage(
          error?.message ||
            "No se pudo abrir la galería."
        );
      }
    };

  const takePhoto =
    async () => {
      try {
        const permission =
          await ImagePicker.requestCameraPermissionsAsync();

        if (
          !permission.granted
        ) {
          setErrorMessage(
            "Debes permitir el acceso a la cámara."
          );

          return;
        }

        const result =
          await ImagePicker.launchCameraAsync({
            mediaTypes: [
              "images",
            ],

            cameraType:
              ImagePicker.CameraType.back,

            allowsEditing:
              false,

            quality: 1,
          });

        if (
          result.canceled ||
          !result.assets.length
        ) {
          return;
        }

        setImageToEdit(
          imageAssetToFile(
            result.assets[0],
            "camera"
          )
        );

        setErrorMessage(
          null
        );
      } catch (
        error: any
      ) {
        setErrorMessage(
          error?.message ||
            "No se pudo abrir la cámara."
        );
      }
    };

  const applyEditedImage = (
    editedFile:
      SelectedMessageFile
  ) => {
    setFile(
      editedFile
    );

    setImageToEdit(
      null
    );

    setErrorMessage(
      null
    );
  };

  const cancelImageEditing =
    () => {
      setImageToEdit(
        null
      );
    };

  const clearFile =
    () => {
      setFile(
        null
      );

      setImageToEdit(
        null
      );

      setErrorMessage(
        null
      );
    };

  const clearError =
    () => {
      setErrorMessage(
        null
      );
    };

  return {
    file,
    imageToEdit,
    errorMessage,

    selectDocument,
    selectImageFromGallery,
    takePhoto,

    applyEditedImage,
    cancelImageEditing,

    clearFile,
    clearError,
  };
}
