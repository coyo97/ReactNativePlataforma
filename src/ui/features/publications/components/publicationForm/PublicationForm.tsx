import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  Image,
  View,
} from "react-native";

import * as DocumentPicker from "expo-document-picker";

import type {
  Publication,
  PublicationCareer,
} from "../../../../../types/publication";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppInput,
  AppText,
  ProgressBar,
} from "../../../../shared/atoms";

import {
  FilePickerField,
  FormSection,
  InfoCallout,
  SelectField,
} from "../../../../shared/molecules";

export type PublicationFormMode =
  | "create"
  | "edit";

export type PublicationSelectedFile = {
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
};

type PublicationFormErrors = {
  title?: string;
  content?: string;
  tags?: string;
};

type PublicationFormProps = {
  mode?: PublicationFormMode;

  publication?: Publication;

  careers: PublicationCareer[];

  onSubmit: (
    formData: FormData,
    onProgress: (
      percentage: number
    ) => void
  ) => Promise<Publication>;

  onSuccess: (
    publication: Publication
  ) => void;

  onCancel?: () => void;

  showCancel?: boolean;

  onSubmittingChange?: (
    submitting: boolean
  ) => void;
};

function getInitialCareerId(
  publication?: Publication
): string {
  const career =
    publication?.careerId ||
    publication?.career;

  if (!career) {
    return "";
  }

  return typeof career ===
    "string"
    ? career
    : career._id;
}

function normalizeTags(
  value: string
): string[] {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((tag) =>
          tag
            .trim()
            .replace(/^#/, "")
        )
        .filter(Boolean)
    )
  );
}

function validateForm({
  title,
  content,
  tags,
}: {
  title: string;
  content: string;
  tags: string[];
}): PublicationFormErrors {
  const errors:
    PublicationFormErrors = {};

  const normalizedTitle =
    title.trim();

  const normalizedContent =
    content.trim();

  if (!normalizedTitle) {
    errors.title =
      "El título es obligatorio.";
  } else if (
    normalizedTitle.length < 3
  ) {
    errors.title =
      "El título debe tener al menos 3 caracteres.";
  } else if (
    normalizedTitle.length > 150
  ) {
    errors.title =
      "El título no puede superar los 150 caracteres.";
  }

  if (!normalizedContent) {
    errors.content =
      "El contenido es obligatorio.";
  } else if (
    normalizedContent.length < 10
  ) {
    errors.content =
      "El contenido debe tener al menos 10 caracteres.";
  } else if (
    normalizedContent.length > 10000
  ) {
    errors.content =
      "El contenido es demasiado extenso.";
  }

  if (tags.length > 5) {
    errors.tags =
      "Puedes usar como máximo 5 etiquetas.";
  } else if (
    tags.some(
      (tag) =>
        tag.length > 30
    )
  ) {
    errors.tags =
      "Cada etiqueta puede tener hasta 30 caracteres.";
  }

  return errors;
}

export function buildPublicationFormData({
  title,
  content,
  tags,
  careerId,
  file,
}: {
  title: string;
  content: string;
  tags: string[];
  careerId?: string;
  file?: PublicationSelectedFile | null;
}): FormData {
  const formData =
    new FormData();

  formData.append(
    "title",
    title.trim()
  );

  formData.append(
    "content",
    content.trim()
  );

  formData.append(
    "tags",
    JSON.stringify(tags)
  );

  if (careerId) {
    formData.append(
      "careerId",
      careerId
    );
  }

  if (file) {
    formData.append(
      "file",

      {
        uri: file.uri,
        name: file.name,
        type:
          file.mimeType ||
          "application/octet-stream",
      } as any
    );
  }

  return formData;
}

export default function PublicationForm({
  mode = "create",

  publication,

  careers,

  onSubmit,
  onSuccess,
  onCancel,

  showCancel = false,

  onSubmittingChange,
}: PublicationFormProps) {
  const { theme } =
    useAppTheme();

  const [
    title,
    setTitle,
  ] = useState(
    publication?.title ||
      ""
  );

  const [
    content,
    setContent,
  ] = useState(
    publication?.content ||
      ""
  );

  const [
    tagsText,
    setTagsText,
  ] = useState(
    publication?.tags?.join(
      ", "
    ) || ""
  );

  const [
    careerId,
    setCareerId,
  ] = useState(
    getInitialCareerId(
      publication
    )
  );

  const [
    file,
    setFile,
  ] =
    useState<PublicationSelectedFile | null>(
      null
    );

  const [
    errors,
    setErrors,
  ] =
    useState<PublicationFormErrors>(
      {}
    );

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState<string | null>(
      null
    );

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    progress,
    setProgress,
  ] = useState(0);

  useEffect(() => {
    setTitle(
      publication?.title ||
        ""
    );

    setContent(
      publication?.content ||
        ""
    );

    setTagsText(
      publication?.tags?.join(
        ", "
      ) || ""
    );

    setCareerId(
      getInitialCareerId(
        publication
      )
    );

    setFile(null);
    setErrors({});
    setErrorMessage(null);
    setProgress(0);
  }, [
    publication,
    mode,
  ]);

  const tags =
    useMemo(
      () =>
        normalizeTags(
          tagsText
        ),
      [tagsText]
    );

  const careerOptions =
    useMemo(
      () =>
        careers.map(
          (career) => ({
            value:
              career._id,

            label:
              career.name,
          })
        ),
      [careers]
    );

  const isImage =
    Boolean(
      file?.mimeType?.startsWith(
        "image/"
      )
    );

  const selectFile =
    async () => {
      try {
        const result =
          await DocumentPicker.getDocumentAsync({
            type: "*/*",

            copyToCacheDirectory:
              true,

            multiple: false,
          });

        if (
          result.canceled ||
          !result.assets.length
        ) {
          return;
        }

        const selected =
          result.assets[0];

        setFile({
          uri: selected.uri,
          name: selected.name,

          mimeType:
            selected.mimeType ||
            undefined,

          size:
            selected.size,
        });
      } catch (
        selectionError: any
      ) {
        Alert.alert(
          "No se pudo seleccionar",

          selectionError?.message ||
            "No fue posible seleccionar el archivo."
        );
      }
    };

  const reset = () => {
    setTitle("");
    setContent("");
    setTagsText("");
    setCareerId("");
    setFile(null);
    setErrors({});
    setErrorMessage(null);
    setProgress(0);
  };

  const handleSubmit =
    async () => {
      if (submitting) {
        return;
      }

      const nextErrors =
        validateForm({
          title,
          content,
          tags,
        });

      if (
        Object.values(
          nextErrors
        ).some(Boolean)
      ) {
        setErrors(
          nextErrors
        );

        return;
      }

      setErrors({});
      setErrorMessage(null);
      setProgress(0);
      setSubmitting(true);

      onSubmittingChange?.(
        true
      );

      try {
        const formData =
          buildPublicationFormData({
            title,
            content,
            tags,
            careerId:
              careerId ||
              undefined,
            file,
          });

        const savedPublication =
          await onSubmit(
            formData,
            setProgress
          );

        if (
          mode === "create"
        ) {
          reset();
        }

        onSuccess(
          savedPublication
        );
      } catch (
        submitError: any
      ) {
        const status =
          submitError?.status;

        const rawMessage =
          submitError?.message ||
          "";

        const normalized =
          rawMessage.toLowerCase();

        if (
          normalized.includes(
            "moderación"
          ) ||
          normalized.includes(
            "moderacion"
          ) ||
          normalized.includes(
            "contenido inapropiado"
          )
        ) {
          setErrorMessage(
            "El contenido fue bloqueado por moderación. Revisa el título, el texto y el archivo adjunto."
          );
        } else if (
          status === 413 ||
          normalized.includes(
            "demasiado grande"
          )
        ) {
          setErrorMessage(
            "El archivo seleccionado es demasiado grande."
          );
        } else if (
          normalized.includes(
            "tipo de archivo"
          ) ||
          normalized.includes(
            "formato"
          )
        ) {
          setErrorMessage(
            "El formato del archivo no está permitido."
          );
        } else {
          setErrorMessage(
            rawMessage ||
              "No se pudo guardar la publicación."
          );
        }
      } finally {
        setSubmitting(false);

        onSubmittingChange?.(
          false
        );
      }
    };

  return (
    <View
      style={{
        gap:
          theme.spacing.sectionGap,
      }}
    >
      {errorMessage ? (
        <InfoCallout
          variant="error"
          title="No se pudo guardar"
          message={
            errorMessage
          }
        />
      ) : null}

      <FormSection
        title="Contenido"
        description="Escribe la información principal de la publicación."
      >
        <AppInput
          label="Título"
          value={title}
          onChangeText={(
            value
          ) => {
            setTitle(value);

            setErrors(
              (current) => ({
                ...current,
                title: undefined,
              })
            );
          }}
          placeholder="Ej: Apuntes de cálculo diferencial"
          error={errors.title}
          disabled={submitting}
          maxLength={150}
        />

        <AppInput
          label="Contenido"
          value={content}
          onChangeText={(
            value
          ) => {
            setContent(value);

            setErrors(
              (current) => ({
                ...current,
                content:
                  undefined,
              })
            );
          }}
          placeholder="Describe el contenido del material..."
          hint="Puedes escribir explicaciones, resúmenes o indicaciones sobre el archivo."
          error={
            errors.content
          }
          disabled={submitting}
          multiline
          numberOfLines={8}
          inputStyle={{
            minHeight: 190,
          }}
        />

        <AppInput
          label="Etiquetas"
          value={tagsText}
          onChangeText={(
            value
          ) => {
            setTagsText(
              value
            );

            setErrors(
              (current) => ({
                ...current,
                tags: undefined,
              })
            );
          }}
          placeholder="Ej: física, integración, ejercicios"
          hint={`${tags.length}/5 etiquetas. Sepáralas con comas.`}
          error={errors.tags}
          disabled={submitting}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </FormSection>

      <FormSection
        title="Carrera"
        description="Relaciona la publicación con una carrera cuando corresponda."
      >
        <SelectField
          label="Carrera"
          value={careerId}
          options={
            careerOptions
          }
          onChange={
            setCareerId
          }
          placeholder="Seleccionar carrera"
          emptyLabel="Publicación general"
          optional
          disabled={submitting}
          hint="Las publicaciones generales pueden dejar este campo vacío."
        />
      </FormSection>

      <FormSection
        title="Archivo adjunto"
        description={
          mode === "edit" &&
          publication?.filePath
            ? "Selecciona un archivo nuevo solamente cuando quieras reemplazar el archivo actual."
            : "Puedes adjuntar una imagen, documento, audio o video."
        }
      >
        {mode === "edit" &&
        publication?.filePath &&
        !file ? (
          <InfoCallout
            variant="neutral"
            title="Archivo actual"
            message="El archivo existente se conservará mientras no selecciones uno nuevo."
            iconName="attach-file"
          />
        ) : null}

        <FilePickerField
          label="Archivo"
          description="Selecciona el material que deseas compartir."
          selectedFileName={
            file?.name
          }
          selectLabel="Seleccionar archivo"
          changeLabel="Cambiar archivo"
          disabled={submitting}
          onSelect={() => {
            void selectFile();
          }}
          onRemove={() => {
            setFile(null);
          }}
        />

        {file &&
        isImage ? (
          <Image
            source={{
              uri: file.uri,
            }}
            resizeMode="cover"
            style={{
              width: "100%",
              aspectRatio:
                16 / 10,

              borderRadius:
                theme.radius.md,

              backgroundColor:
                theme.colors.surface.subtle,
            }}
          />
        ) : null}
      </FormSection>

      {submitting ? (
        <FormSection
          title={
            mode === "edit"
              ? "Guardando cambios"
              : "Publicando material"
          }
          description="Espera mientras se procesa y verifica el contenido."
          variant="subtle"
        >
          <ProgressBar
            value={progress}
            label={
              progress > 0
                ? "Subiendo archivo"
                : "Verificando contenido"
            }
          />
        </FormSection>
      ) : null}

      <View
        style={{
          flexDirection: "row",
          gap: theme.spacing.sm,
        }}
      >
        {showCancel &&
        onCancel ? (
          <AppButton
            label="Cancelar"
            variant="ghost"
            appearance="outline"
            disabled={submitting}
            onPress={onCancel}
            style={{
              flex: 1,
            }}
          />
        ) : null}

        <AppButton
          label={
            mode === "edit"
              ? "Guardar cambios"
              : "Publicar"
          }
          loading={submitting}
          disabled={submitting}
          onPress={() => {
            void handleSubmit();
          }}
          style={{
            flex: 1,
          }}
        />
      </View>
    </View>
  );
}
