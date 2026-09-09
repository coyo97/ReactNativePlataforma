import React, {
  useState,
} from "react";

import {
  Alert,
  Image,
  View,
} from "react-native";

import * as DocumentPicker from "expo-document-picker";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppAvatar,
  AppButton,
} from "../../../../shared/atoms";

import {
  AppModal,
  InfoCallout,
} from "../../../../shared/molecules";

type ProfilePhotoModalProps = {
  visible: boolean;

  name: string;

  photoUrl?: string;

  canManage?: boolean;
  submitting?: boolean;

  onClose: () => void;

  onUpload?: (
    formData: FormData
  ) => Promise<void>;

  onDelete?: () =>
    Promise<void>;
};

export default function ProfilePhotoModal({
  visible,

  name,
  photoUrl,

  canManage = false,
  submitting = false,

  onClose,
  onUpload,
  onDelete,
}: ProfilePhotoModalProps) {
  const { theme } =
    useAppTheme();

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState<string | null>(
      null
    );

  const selectPhoto =
    async () => {
      if (
        submitting ||
        !onUpload
      ) {
        return;
      }

      try {
        const result =
          await DocumentPicker.getDocumentAsync({
            type: "image/*",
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

        const formData =
          new FormData();

        formData.append(
          "file",

          {
            uri: asset.uri,
            name: asset.name,
            type:
              asset.mimeType ||
              "image/jpeg",
          } as any
        );

        setErrorMessage(null);

        await onUpload(
          formData
        );
      } catch (
        error: any
      ) {
        setErrorMessage(
          error?.message ||
            "No se pudo actualizar la fotografía."
        );
      }
    };

  const confirmDelete =
    () => {
      if (
        submitting ||
        !onDelete
      ) {
        return;
      }

      Alert.alert(
        "Eliminar fotografía",

        "¿Deseas eliminar tu foto de perfil?",

        [
          {
            text: "Cancelar",
            style: "cancel",
          },

          {
            text: "Eliminar",
            style: "destructive",

            onPress: async () => {
              try {
                setErrorMessage(
                  null
                );

                await onDelete();
              } catch (
                error: any
              ) {
                setErrorMessage(
                  error?.message ||
                    "No se pudo eliminar la fotografía."
                );
              }
            },
          },
        ]
      );
    };

  return (
    <AppModal
      visible={visible}
      title="Foto de perfil"
      description={
        canManage
          ? "Puedes ver, reemplazar o eliminar tu fotografía."
          : "Fotografía pública del usuario."
      }
      onClose={() => {
        if (!submitting) {
          onClose();
        }
      }}
    >
      <View
        style={{
          gap:
            theme.spacing
              .sectionGap,
        }}
      >
        {errorMessage ? (
          <InfoCallout
            variant="error"
            message={
              errorMessage
            }
          />
        ) : null}

        {photoUrl ? (
          <Image
            source={{
              uri: photoUrl,
            }}
            resizeMode="contain"
            style={{
              width: "100%",
              aspectRatio: 1,

              borderRadius:
                theme.radius.md,

              backgroundColor:
                "#000",
            }}
          />
        ) : (
          <View
            style={{
              alignItems: "center",
              justifyContent:
                "center",

              paddingVertical:
                theme.spacing.xl,
            }}
          >
            <AppAvatar
              name={name}
              size={160}
            />
          </View>
        )}

        {canManage ? (
          <View
            style={{
              gap:
                theme.spacing.sm,
            }}
          >
            <AppButton
              label={
                photoUrl
                  ? "Cambiar fotografía"
                  : "Subir fotografía"
              }
              iconName="photo-camera"
              loading={submitting}
              disabled={submitting}
              onPress={() => {
                void selectPhoto();
              }}
            />

            {photoUrl ? (
              <AppButton
                label="Eliminar fotografía"
                variant="danger"
                appearance="outline"
                disabled={submitting}
                onPress={
                  confirmDelete
                }
              />
            ) : null}
          </View>
        ) : null}

        <AppButton
          label="Cerrar"
          variant="ghost"
          appearance="outline"
          disabled={submitting}
          onPress={onClose}
        />
      </View>
    </AppModal>
  );
}
