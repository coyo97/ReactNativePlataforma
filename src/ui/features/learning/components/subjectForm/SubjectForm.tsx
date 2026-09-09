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

export type SubjectFormValues = {
  title: string;
  career: string;
  jurisdiction: string;
};

type SubjectFormProps = {
  isInsidePlan: boolean;

  initialValues?: Partial<SubjectFormValues>;

  submitting?: boolean;

  submitLabel?: string;
  submittingLabel?: string;

  showContainer?: boolean;
  showCancel?: boolean;

  resetAfterSubmit?: boolean;

  onSubmit: (
    values: SubjectFormValues
  ) => Promise<void>;

  onCancel?: () => void;
};

const DEFAULT_VALUES: SubjectFormValues = {
  title: "",
  career: "",
  jurisdiction: "",
};

export default function SubjectForm({
  isInsidePlan,

  initialValues,

  submitting = false,

  submitLabel = "Crear materia",
  submittingLabel = "Guardando...",

  showContainer = true,
  showCancel = false,

  resetAfterSubmit = true,

  onSubmit,
  onCancel,
}: SubjectFormProps) {
  const { theme } = useAppTheme();

  const initial: SubjectFormValues = {
    ...DEFAULT_VALUES,
    ...initialValues,
  };

  const [title, setTitle] =
    useState(initial.title);

  const [career, setCareer] =
    useState(initial.career);

  const [
    jurisdiction,
    setJurisdiction,
  ] = useState(initial.jurisdiction);

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  const normalizedTitle =
    title.trim();

  const titleError =
    submitted &&
    !normalizedTitle
      ? "El nombre de la materia es obligatorio."
      : undefined;

  const isValid =
    normalizedTitle.length > 0;

  const reset = () => {
    setTitle(initial.title);
    setCareer(initial.career);
    setJurisdiction(
      initial.jurisdiction
    );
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

      career:
        career.trim(),

      jurisdiction:
        jurisdiction.trim(),
    });

    if (resetAfterSubmit) {
      reset();
    }
  };

  const formContent = (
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
            Crear materia
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Agrega una materia para organizar
            temas, apuntes y juegos.
          </AppText>
        </View>
      ) : null}

      <AppInput
        label="Nombre de la materia"
        value={title}
        onChangeText={setTitle}
        placeholder="Ej: Derecho Civil"
        error={titleError}
        disabled={submitting}
        autoCapitalize="words"
        returnKeyType="next"
      />

      {!isInsidePlan ? (
        <AppInput
          label="Carrera o área"
          value={career}
          onChangeText={setCareer}
          placeholder="Ej: Derecho"
          hint="Este campo es opcional."
          disabled={submitting}
          autoCapitalize="words"
          returnKeyType="next"
        />
      ) : null}

      <AppInput
        label="Jurisdicción"
        value={jurisdiction}
        onChangeText={setJurisdiction}
        placeholder="Ej: Bolivia"
        hint="Si no escribes una, se utilizará General."
        disabled={submitting}
        autoCapitalize="words"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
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
          onPress={handleSubmit}
          style={{
            flex: 1,
          }}
        />
      </View>
    </View>
  );

  if (!showContainer) {
    return formContent;
  }

  return (
    <AppCard variant="outlined">
      {formContent}
    </AppCard>
  );
}
