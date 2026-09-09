import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Image,
  ScrollView,
  View,
} from "react-native";

import * as DocumentPicker from "expo-document-picker";

import type {
  UserProfile,
} from "../../../../../types/profile";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppInput,
} from "../../../../shared/atoms";

import {
  AppModal,
  FilePickerField,
  FormSection,
  InfoCallout,
} from "../../../../shared/molecules";

type SelectedProfilePhoto = {
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
};

type ProfileEditModalProps = {
  visible: boolean;

  profile: UserProfile;

  submitting?: boolean;

  onClose: () => void;

  onSubmit: (
    formData: FormData
  ) => Promise<void>;
};

function normalizeInterests(
  value: string
): string[] {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((interest) =>
          interest
            .trim()
            .replace(/^#/, "")
        )
        .filter(Boolean)
    )
  );
}

function sameInterests(
  first: string[],
  second: string[]
): boolean {
  if (
    first.length !==
    second.length
  ) {
    return false;
  }

  return first.every(
    (value, index) =>
      value ===
      second[index]
  );
}

export default function ProfileEditModal({
  visible,

  profile,

  submitting = false,

  onClose,
  onSubmit,
}: ProfileEditModalProps) {
  const { theme } =
    useAppTheme();

  const [
    bio,
    setBio,
  ] = useState(
    profile.bio || ""
  );

  const [
    interestsText,
    setInterestsText,
  ] = useState(
    profile.interests?.join(
      ", "
    ) || ""
  );

  const [
    photo,
    setPhoto,
  ] =
    useState<SelectedProfilePhoto | null>(
      null
    );

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState<string | null>(
      null
    );

  useEffect(() => {
    if (!visible) {
      return;
    }

    setBio(
      profile.bio || ""
    );

    setInterestsText(
      profile.interests?.join(
        ", "
      ) || ""
    );

    setPhoto(null);
    setSubmitted(false);
    setErrorMessage(null);
  }, [
    visible,
    profile,
  ]);

  const interests =
    useMemo(
      () =>
        normalizeInterests(
          interestsText
        ),
      [interestsText]
    );

  const bioError =
    submitted &&
    bio.trim().length > 2000
      ? "La biografía no puede superar los 2000 caracteres."
      : undefined;

  const interestsError =
    submitted &&
    interests.length > 15
      ? "Puedes registrar como máximo 15 intereses."
      : submitted &&
          interests.some(
            (interest) =>
              interest.length >
              50
          )
        ? "Cada interés puede tener hasta 50 caracteres."
        : undefined;

  const selectPhoto =
    async () => {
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

        setPhoto({
          uri: asset.uri,
          name: asset.name,

          mimeType:
            asset.mimeType ||
            "image/jpeg",

          size:
            asset.size,
        });

        setErrorMessage(null);
      } catch (
        error: any
      ) {
        setErrorMessage(
          error?.message ||
            "No se pudo seleccionar la fotografía."
        );
      }
    };

  const save = async () => {
    setSubmitted(true);
    setErrorMessage(null);

    if (
      bioError ||
      interestsError ||
      submitting
    ) {
      return;
    }

    const initialBio =
      profile.bio?.trim() ||
      "";

    const initialInterests =
      profile.interests ??
      [];

    const normalizedBio =
      bio.trim();

    const bioChanged =
      normalizedBio !==
      initialBio;

    const interestsChanged =
      !sameInterests(
        interests,
        initialInterests
      );

    if (
      !bioChanged &&
      !interestsChanged &&
      !photo
    ) {
      setErrorMessage(
        "No hay cambios para actualizar."
      );

      return;
    }

    const formData =
      new FormData();

    /*
     * Se envía incluso una cadena vacía
     * cuando el usuario quiere borrar
     * su biografía.
     */
    if (bioChanged) {
      formData.append(
        "bio",
        normalizedBio
      );
    }

    if (
      interestsChanged
    ) {
      formData.append(
        "interests",
        JSON.stringify(
          interests
        )
      );
    }

    if (photo) {
      formData.append(
        "file",

        {
          uri: photo.uri,
          name: photo.name,
          type:
            photo.mimeType ||
            "image/jpeg",
        } as any
      );
    }

    try {
      await onSubmit(
        formData
      );
    } catch (
      error: any
    ) {
      const status =
        error?.status;

      const message =
        error?.message ||
        "";

      const normalized =
        message.toLowerCase();

      if (status === 403) {
        setErrorMessage(
          "No tienes permisos para editar el perfil."
        );
      } else if (
        normalized.includes(
          "moderación"
        ) ||
        normalized.includes(
          "moderacion"
        ) ||
        normalized.includes(
          "inapropiado"
        ) ||
        normalized.includes(
          "toxicity"
        )
      ) {
        setErrorMessage(
          "El contenido fue bloqueado por moderación. Revisa la biografía y los intereses."
        );
      } else if (
        normalized.includes(
          "tipo de archivo"
        ) ||
        normalized.includes(
          "unsupported"
        ) ||
        normalized.includes(
          "no permitido"
        )
      ) {
        setErrorMessage(
          "El formato de la fotografía no está permitido."
        );
      } else {
        setErrorMessage(
          message ||
            "No se pudo actualizar el perfil."
        );
      }
    }
  };

  return (
    <AppModal
      visible={visible}
      title="Editar perfil"
      description="Actualiza solamente los campos que necesites."
      onClose={() => {
        if (!submitting) {
          onClose();
        }
      }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          gap:
            theme.spacing
              .sectionGap,

          paddingBottom:
            theme.spacing.lg,
        }}
      >
        {errorMessage ? (
          <InfoCallout
            variant="error"
            title="No se pudo actualizar"
            message={
              errorMessage
            }
          />
        ) : null}

        <InfoCallout
          variant="info"
          title="Consejo"
          message="Puedes modificar uno, varios o todos los campos."
        />

        <FormSection
          title="Información"
          description="Describe brevemente quién eres y qué temas te interesan."
        >
          <AppInput
            label="Biografía"
            value={bio}
            onChangeText={(
              value
            ) => {
              setBio(value);
              setErrorMessage(null);
            }}
            placeholder="Ej.: Estudiante de Derecho interesado en derecho penal."
            hint={`${bio.length}/2000 caracteres`}
            error={bioError}
            multiline
            numberOfLines={6}
            maxLength={2000}
            disabled={submitting}
          />

          <AppInput
            label="Intereses"
            value={
              interestsText
            }
            onChangeText={(
              value
            ) => {
              setInterestsText(
                value
              );

              setErrorMessage(
                null
              );
            }}
            placeholder="Ej.: derecho penal, oratoria, jurisprudencia"
            hint={`${interests.length}/15 intereses. Sepáralos con comas.`}
            error={
              interestsError
            }
            disabled={submitting}
          />
        </FormSection>

        <FormSection
          title="Foto de perfil"
          description="Puedes seleccionar una fotografía nueva."
        >
          <FilePickerField
            label="Fotografía"
            description="Selecciona una imagen desde el dispositivo."
            selectedFileName={
              photo?.name
            }
            selectLabel="Seleccionar fotografía"
            changeLabel="Cambiar fotografía"
            disabled={submitting}
            onSelect={() => {
              void selectPhoto();
            }}
            onRemove={() => {
              setPhoto(null);
            }}
          />

          {photo ? (
            <Image
              source={{
                uri: photo.uri,
              }}
              resizeMode="cover"
              style={{
                width: 150,
                height: 150,

                alignSelf:
                  "center",

                borderRadius:
                  theme.radius
                    .infinity,

                backgroundColor:
                  theme.colors
                    .surface
                    .subtle,
              }}
            />
          ) : null}
        </FormSection>

        <View
          style={{
            flexDirection: "row",

            gap:
              theme.spacing.sm,
          }}
        >
          <AppButton
            label="Cancelar"
            variant="ghost"
            appearance="outline"
            disabled={submitting}
            onPress={onClose}
            style={{
              flex: 1,
            }}
          />

          <AppButton
            label="Guardar cambios"
            loading={submitting}
            disabled={submitting}
            onPress={() => {
              void save();
            }}
            style={{
              flex: 1,
            }}
          />
        </View>
      </ScrollView>
    </AppModal>
  );
}
