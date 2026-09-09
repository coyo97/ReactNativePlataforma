import React, {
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
  AppCard,
  AppInput,
  AppText,
} from "../../../../shared/atoms";

export type TopicFormValues = {
  title: string;
};

type TopicFormProps = {
  initialValues?: Partial<TopicFormValues>;

  submitting?: boolean;

  submitLabel?: string;
  submittingLabel?: string;

  showContainer?: boolean;
  showCancel?: boolean;

  resetAfterSubmit?: boolean;

  onSubmit: (
    values: TopicFormValues
  ) => Promise<void>;

  onCancel?: () => void;
};

const DEFAULT_VALUES: TopicFormValues = {
  title: "",
};

export default function TopicForm({
  initialValues,

  submitting = false,

  submitLabel = "Crear tema",
  submittingLabel = "Guardando...",

  showContainer = true,
  showCancel = false,

  resetAfterSubmit = true,

  onSubmit,
  onCancel,
}: TopicFormProps) {
  const { theme } = useAppTheme();

  const initial: TopicFormValues = {
    ...DEFAULT_VALUES,
    ...initialValues,
  };

  const [
    title,
    setTitle,
  ] = useState(initial.title);

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  const normalizedTitle =
    title.trim();

  const titleError =
    submitted &&
    !normalizedTitle
      ? "El nombre del tema es obligatorio."
      : undefined;

  const isValid =
    normalizedTitle.length > 0;

  const reset = () => {
    setTitle(initial.title);
    setSubmitted(false);
  };

  const handleSubmit = async () => {
    setSubmitted(true);

    if (
      !isValid ||
      submitting
    ) {
      return;
    }

    await onSubmit({
      title:
        normalizedTitle,
    });

    if (resetAfterSubmit) {
      reset();
    }
  };

  const content = (
    <View
      style={{
        gap: theme.spacing.md,
      }}
    >
      {showContainer ? (
        <View
          style={{
            gap: theme.spacing.xs,
          }}
        >
          <AppText variant="labelLg">
            Crear tema
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Divide la materia en temas para
            organizar apuntes, documentos,
            preguntas y juegos.
          </AppText>
        </View>
      ) : null}

      <AppInput
        label="Nombre del tema"
        value={title}
        onChangeText={setTitle}
        placeholder="Ej: Personas y capacidad jurídica"
        error={titleError}
        disabled={submitting}
        autoCapitalize="sentences"
        returnKeyType="done"
        onSubmitEditing={() => {
          void handleSubmit();
        }}
      />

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
            submitting
              ? submittingLabel
              : submitLabel
          }
          loading={submitting}
          disabled={!isValid}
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

  if (!showContainer) {
    return content;
  }

  return (
    <AppCard variant="outlined">
      {content}
    </AppCard>
  );
}
