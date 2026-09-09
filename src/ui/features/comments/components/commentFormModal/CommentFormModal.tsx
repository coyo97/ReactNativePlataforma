import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
} from "react-native";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppInput,
} from "../../../../shared/atoms";

import {
  AppModal,
  InfoCallout,
} from "../../../../shared/molecules";

type CommentFormMode =
  | "create"
  | "edit";

type CommentFormModalProps = {
  visible: boolean;

  mode?: CommentFormMode;

  initialContent?: string;

  submitting?: boolean;

  onClose: () => void;

  onSubmit: (
    content: string
  ) => Promise<void>;
};

export default function CommentFormModal({
  visible,

  mode = "create",

  initialContent = "",

  submitting = false,

  onClose,
  onSubmit,
}: CommentFormModalProps) {
  const { theme } =
    useAppTheme();

  const [
    content,
    setContent,
  ] = useState(
    initialContent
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

    setContent(
      initialContent
    );

    setSubmitted(false);
    setErrorMessage(null);
  }, [
    visible,
    initialContent,
  ]);

  const normalizedContent =
    content.trim();

  const fieldError =
    submitted &&
    !normalizedContent
      ? "El comentario no puede estar vacío."
      : submitted &&
          normalizedContent.length >
            2000
        ? "El comentario no puede superar los 2000 caracteres."
        : undefined;

  const save = async () => {
    setSubmitted(true);
    setErrorMessage(null);

    if (
      !normalizedContent ||
      normalizedContent.length >
        2000 ||
      submitting
    ) {
      return;
    }

    try {
      await onSubmit(
        normalizedContent
      );

      setContent("");
      setSubmitted(false);
    } catch (
      error: any
    ) {
      const message =
        error?.message ||
        "No se pudo guardar el comentario.";

      const normalized =
        message.toLowerCase();

      if (
        normalized.includes(
          "moderación"
        ) ||
        normalized.includes(
          "moderacion"
        ) ||
        normalized.includes(
          "inapropiado"
        )
      ) {
        setErrorMessage(
          "El comentario fue bloqueado por moderación. Revisa su contenido."
        );
      } else {
        setErrorMessage(
          message
        );
      }
    }
  };

  return (
    <AppModal
      visible={visible}
      title={
        mode === "edit"
          ? "Editar comentario"
          : "Nuevo comentario"
      }
      description={
        mode === "edit"
          ? "Modifica el contenido de tu comentario."
          : "Comparte una opinión o respuesta sobre la publicación."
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
            title="No se pudo guardar"
            message={
              errorMessage
            }
          />
        ) : null}

        <AppInput
          label="Comentario"
          value={content}
          onChangeText={(
            value
          ) => {
            setContent(value);
            setErrorMessage(null);
          }}
          placeholder="Escribe tu comentario..."
          error={fieldError}
          hint={`${content.length}/2000 caracteres`}
          disabled={submitting}
          multiline
          numberOfLines={6}
          maxLength={2000}
        />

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
            label={
              mode === "edit"
                ? "Guardar cambios"
                : "Publicar comentario"
            }
            loading={submitting}
            disabled={
              submitting ||
              !normalizedContent
            }
            onPress={() => {
              void save();
            }}
            style={{
              flex: 1,
            }}
          />
        </View>
      </View>
    </AppModal>
  );
}
