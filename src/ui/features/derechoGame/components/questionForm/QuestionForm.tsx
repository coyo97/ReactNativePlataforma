import React, {
  useMemo,
  useState,
} from "react";

import {
  View,
} from "react-native";

import type {
  DerechoGameQuestionType,
} from "../../../../../types/derechoGame";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppInput,
  AppText,
} from "../../../../shared/atoms";

import {
  FormSection,
  InfoCallout,
  SegmentedControl,
} from "../../../../shared/molecules";

export type QuestionDifficulty =
  | "easy"
  | "medium"
  | "hard";

export type QuestionFormValues = {
  question: string;

  type:
    DerechoGameQuestionType;

  options: string[];

  correctOptionIndex?: number;
  correctAnswer: string;

  explanation: string;
  category: string;

  difficulty:
    QuestionDifficulty;

  points: number;
};

type QuestionFormProps = {
  initialValues?: Partial<QuestionFormValues>;

  submitting?: boolean;

  submitLabel?: string;
  submittingLabel?: string;

  onSubmit: (
    values: QuestionFormValues
  ) => Promise<void>;
};

const normalizeDifficulty = (
  value?: string
): QuestionDifficulty => {
  if (
    value === "easy" ||
    value === "hard"
  ) {
    return value;
  }

  return "medium";
};

export default function QuestionForm({
  initialValues,

  submitting = false,

  submitLabel = "Guardar pregunta",
  submittingLabel = "Guardando...",

  onSubmit,
}: QuestionFormProps) {
  const { theme } =
    useAppTheme();

  const [
    question,
    setQuestion,
  ] = useState(
    initialValues?.question ||
      ""
  );

  const [
    type,
    setType,
  ] =
    useState<DerechoGameQuestionType>(
      initialValues?.type ||
        "multiple"
    );

  const [
    optionsText,
    setOptionsText,
  ] = useState(
    initialValues?.options?.join(
      "\n"
    ) || ""
  );

  const [
    correctOption,
    setCorrectOption,
  ] = useState(
    initialValues
      ?.correctOptionIndex !==
    undefined
      ? String(
          initialValues.correctOptionIndex +
            1
        )
      : "1"
  );

  const [
    correctAnswer,
    setCorrectAnswer,
  ] = useState(
    initialValues
      ?.correctAnswer || ""
  );

  const [
    explanation,
    setExplanation,
  ] = useState(
    initialValues
      ?.explanation || ""
  );

  const [
    category,
    setCategory,
  ] = useState(
    initialValues?.category ||
      "general"
  );

  const [
    difficulty,
    setDifficulty,
  ] =
    useState<QuestionDifficulty>(
      normalizeDifficulty(
        initialValues?.difficulty
      )
    );

  const [
    points,
    setPoints,
  ] = useState(
    String(
      initialValues?.points ||
        10
    )
  );

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  /* =====================================================
     OPCIONES
  ===================================================== */

  const options = useMemo(() => {
    if (type === "short") {
      return [];
    }

    if (
      type === "true_false"
    ) {
      return [
        "Verdadero",
        "Falso",
      ];
    }

    return optionsText
      .split("\n")
      .map((option) =>
        option.trim()
      )
      .filter(Boolean);
  }, [
    type,
    optionsText,
  ]);

  const correctOptionIndex =
    Number(correctOption) - 1;

  const parsedPoints =
    Number(points);

  /* =====================================================
     VALIDACIONES
  ===================================================== */

  const questionError =
    submitted &&
    !question.trim()
      ? "La pregunta es obligatoria."
      : undefined;

  const optionsError =
    submitted &&
    type === "multiple" &&
    options.length < 2
      ? "Debes escribir al menos dos opciones."
      : undefined;

  const correctOptionError =
    submitted &&
    type !== "short" &&
    (
      !Number.isInteger(
        correctOptionIndex
      ) ||
      correctOptionIndex < 0 ||
      correctOptionIndex >=
        options.length
    )
      ? "El número de la respuesta correcta no es válido."
      : undefined;

  const correctAnswerError =
    submitted &&
    type === "short" &&
    !correctAnswer.trim()
      ? "La respuesta correcta es obligatoria."
      : undefined;

  const pointsError =
    submitted &&
    (
      !Number.isInteger(
        parsedPoints
      ) ||
      parsedPoints < 1
    )
      ? "Los puntos deben ser un número entero mayor o igual a 1."
      : undefined;

  const isValid =
    question.trim().length > 0 &&
    Number.isInteger(
      parsedPoints
    ) &&
    parsedPoints >= 1 &&
    (
      type === "short"
        ? correctAnswer.trim()
            .length > 0
        : (
            options.length >= 2 &&
            Number.isInteger(
              correctOptionIndex
            ) &&
            correctOptionIndex >=
              0 &&
            correctOptionIndex <
              options.length
          )
    );

  /* =====================================================
     ENVÍO
  ===================================================== */

  const handleSubmit =
    async () => {
      setSubmitted(true);

      if (
        !isValid ||
        submitting
      ) {
        return;
      }

      await onSubmit({
        question:
          question.trim(),

        type,

        options,

        correctOptionIndex:
          type === "short"
            ? undefined
            : correctOptionIndex,

        correctAnswer:
          type === "short"
            ? correctAnswer.trim()
            : options[
                correctOptionIndex
              ] || "",

        explanation:
          explanation.trim(),

        category:
          category.trim() ||
          "general",

        difficulty,

        points:
          parsedPoints,
      });
    };

  /* =====================================================
     INTERFAZ
  ===================================================== */

  return (
    <View
      style={{
        gap:
          theme.spacing
            .sectionGap,
      }}
    >
      <FormSection
        title="Contenido de la pregunta"
        description="Escribe la pregunta y selecciona el tipo de respuesta."
      >
        <AppInput
          label="Pregunta"
          value={question}
          onChangeText={
            setQuestion
          }
          placeholder="Ej: ¿Qué es una persona jurídica?"
          error={
            questionError
          }
          disabled={submitting}
          multiline
          numberOfLines={4}
          inputStyle={{
            minHeight: 110,
          }}
        />

        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <AppText variant="labelSm">
            Tipo de pregunta
          </AppText>

          <SegmentedControl
            value={type}
            onChange={(value) => {
              setType(value);
              setCorrectOption("1");
            }}
            disabled={submitting}
            options={[
              {
                value: "multiple",
                label: "Opciones",
              },
              {
                value: "true_false",
                label: "V/F",
              },
              {
                value: "short",
                label: "Corta",
              },
            ]}
          />
        </View>

        {type ===
        "multiple" ? (
          <AppInput
            label="Opciones"
            value={optionsText}
            onChangeText={
              setOptionsText
            }
            placeholder={
              "Primera opción\nSegunda opción\nTercera opción"
            }
            hint="Escribe una opción por cada línea."
            error={
              optionsError
            }
            disabled={submitting}
            multiline
            numberOfLines={6}
            inputStyle={{
              minHeight: 150,
            }}
          />
        ) : null}

        {type ===
        "true_false" ? (
          <InfoCallout
            variant="info"
            title="Opciones automáticas"
            message="Esta pregunta tendrá únicamente las opciones Verdadero y Falso."
            iconName="rule"
          />
        ) : null}

        {type !== "short" ? (
          <AppInput
            label="Número de la respuesta correcta"
            value={
              correctOption
            }
            onChangeText={
              setCorrectOption
            }
            placeholder="Ej: 1"
            hint={
              type ===
              "true_false"
                ? "1 corresponde a Verdadero y 2 a Falso."
                : "Utiliza la posición de la opción correcta."
            }
            error={
              correctOptionError
            }
            disabled={submitting}
            keyboardType="numeric"
          />
        ) : (
          <AppInput
            label="Respuesta correcta"
            value={
              correctAnswer
            }
            onChangeText={
              setCorrectAnswer
            }
            placeholder="Escribe la respuesta esperada"
            error={
              correctAnswerError
            }
            disabled={submitting}
            multiline
            numberOfLines={3}
            inputStyle={{
              minHeight: 90,
            }}
          />
        )}
      </FormSection>

      <FormSection
        title="Explicación"
        description="Agrega una explicación para mostrar después de responder."
      >
        <AppInput
          label="Explicación de la respuesta"
          value={explanation}
          onChangeText={
            setExplanation
          }
          placeholder="Explica por qué esa es la respuesta correcta."
          hint="Este campo es opcional."
          disabled={submitting}
          multiline
          numberOfLines={4}
          inputStyle={{
            minHeight: 110,
          }}
        />
      </FormSection>

      <FormSection
        title="Clasificación y puntaje"
        description="Estos datos permiten organizar y equilibrar las preguntas del juego."
      >
        <AppInput
          label="Categoría"
          value={category}
          onChangeText={
            setCategory
          }
          placeholder="Ej: general"
          hint="Se utilizará general cuando quede vacío."
          disabled={submitting}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <AppText variant="labelSm">
            Dificultad
          </AppText>

          <SegmentedControl
            value={difficulty}
            onChange={
              setDifficulty
            }
            disabled={submitting}
            options={[
              {
                value: "easy",
                label: "Fácil",
              },
              {
                value: "medium",
                label: "Media",
              },
              {
                value: "hard",
                label: "Difícil",
              },
            ]}
          />
        </View>

        <AppInput
          label="Puntos"
          value={points}
          onChangeText={
            setPoints
          }
          placeholder="Ej: 10"
          hint="Puntos obtenidos al responder correctamente."
          error={pointsError}
          disabled={submitting}
          keyboardType="numeric"
          returnKeyType="done"
          onSubmitEditing={() => {
            void handleSubmit();
          }}
        />
      </FormSection>

      <AppButton
        label={
          submitting
            ? submittingLabel
            : submitLabel
        }
        fullWidth
        loading={submitting}
        disabled={!isValid}
        onPress={() => {
          void handleSubmit();
        }}
      />
    </View>
  );
}
