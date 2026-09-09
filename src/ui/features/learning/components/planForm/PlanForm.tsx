import React, {
  useState,
} from "react";

import {
  View,
} from "react-native";

import type {
  LearningPlanMode,
} from "../../../../../types/learning";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppInput,
  AppText,
} from "../../../../shared/atoms";

import {
  SegmentedControl,
} from "../../../../shared/molecules";

export type PlanFormValues = {
  career: string;
  mode: LearningPlanMode;
  level: number;
  year?: number;
};

type PlanFormProps = {
  submitting?: boolean;

  onSubmit: (
    values: PlanFormValues
  ) => Promise<void>;
};

export default function PlanForm({
  submitting = false,
  onSubmit,
}: PlanFormProps) {
  const { theme } = useAppTheme();

  const [career, setCareer] =
    useState("");

  const [mode, setMode] =
    useState<LearningPlanMode>(
      "annual"
    );

  const [level, setLevel] =
    useState("1");

  const [year, setYear] =
    useState("");

  const [submitted, setSubmitted] =
    useState(false);

  const parsedLevel =
    Number(level);

  const parsedYear = year.trim()
    ? Number(year)
    : undefined;

  const careerError =
    submitted && !career.trim()
      ? "La carrera o área es obligatoria."
      : undefined;

  const levelError =
    submitted &&
    (
      !Number.isInteger(
        parsedLevel
      ) ||
      parsedLevel < 1
    )
      ? mode === "annual"
        ? "El número de año no es válido."
        : "El número de semestre no es válido."
      : undefined;

  const yearError =
    submitted &&
    parsedYear !== undefined &&
    (
      !Number.isInteger(
        parsedYear
      ) ||
      parsedYear < 1900
    )
      ? "El año calendario no es válido."
      : undefined;

  const isValid =
    career.trim().length > 0 &&
    Number.isInteger(
      parsedLevel
    ) &&
    parsedLevel >= 1 &&
    (
      parsedYear === undefined ||
      (
        Number.isInteger(
          parsedYear
        ) &&
        parsedYear >= 1900
      )
    );

  const reset = () => {
    setCareer("");
    setMode("annual");
    setLevel("1");
    setYear("");
    setSubmitted(false);
  };

  const handleSubmit = async () => {
    setSubmitted(true);

    if (!isValid || submitting) {
      return;
    }

    try {
      await onSubmit({
        career:
          career.trim(),

        mode,

        level:
          parsedLevel,

        year:
          parsedYear,
      });

      reset();
    } catch {
      /*
       * El error se muestra desde
       * la mutación de PlansScreen.
       */
    }
  };

  return (
    <AppCard
      variant="outlined"
      style={{
        gap: theme.spacing.md,
      }}
    >
      <View
        style={{
          gap: theme.spacing.xs,
        }}
      >
        <AppText variant="labelLg">
          Crear carrera o plan
        </AppText>

        <AppText
          variant="bodySm"
          color="secondary"
        >
          Organiza tus materias por
          carrera, año o semestre.
        </AppText>
      </View>

      <AppInput
        label="Carrera o área"
        value={career}
        onChangeText={setCareer}
        placeholder="Ej: Derecho"
        error={careerError}
        disabled={submitting}
        autoCapitalize="words"
      />

      <View
        style={{
          gap: theme.spacing.xs,
        }}
      >
        <AppText variant="labelSm">
          Tipo de organización
        </AppText>

        <SegmentedControl
          value={mode}
          disabled={submitting}
          onChange={setMode}
          options={[
            {
              label: "Año",
              value: "annual",
            },
            {
              label: "Semestre",
              value: "semester",
            },
          ]}
        />
      </View>

      <AppInput
        label={
          mode === "annual"
            ? "Número de año"
            : "Número de semestre"
        }
        value={level}
        onChangeText={setLevel}
        placeholder={
          mode === "annual"
            ? "Ej: 1"
            : "Ej: 2"
        }
        error={levelError}
        disabled={submitting}
        keyboardType="numeric"
      />

      <AppInput
        label="Año calendario"
        value={year}
        onChangeText={setYear}
        placeholder="Ej: 2026"
        hint="Este campo es opcional."
        error={yearError}
        disabled={submitting}
        keyboardType="numeric"
      />

      <AppButton
        label="Crear plan"
        loading={submitting}
        disabled={!isValid}
        fullWidth
        onPress={handleSubmit}
      />
    </AppCard>
  );
}
