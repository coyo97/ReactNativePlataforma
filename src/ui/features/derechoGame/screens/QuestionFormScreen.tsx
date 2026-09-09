import React, {
  useMemo,
} from "react";

import {
  Alert,
  ScrollView,
  View,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createDerechoGameQuestion,
  updateDerechoGameQuestion,
} from "../../../../async/services/derechoGameService";

import type {
  DerechoGameQuestion,
} from "../../../../types/derechoGame";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  ErrorState,
  ScreenHeader,
} from "../../../shared/molecules";

import QuestionForm, {
  type QuestionDifficulty,
  type QuestionFormValues,
} from "../components/questionForm/QuestionForm";

/* =====================================================
   PARSEAR PREGUNTA RECIBIDA
===================================================== */

function parseQuestion(
  value: unknown
): DerechoGameQuestion | null {
  if (
    typeof value !== "string"
  ) {
    return null;
  }

  try {
    const parsed =
      JSON.parse(value);

    if (
      !parsed ||
      typeof parsed !== "object"
    ) {
      return null;
    }

    return parsed as DerechoGameQuestion;
  } catch {
    return null;
  }
}

function normalizeDifficulty(
  value?: string
): QuestionDifficulty {
  if (
    value === "easy" ||
    value === "hard"
  ) {
    return value;
  }

  return "medium";
}

export default function QuestionFormScreen() {
  const router = useRouter();

  const params =
    useLocalSearchParams();

  const queryClient =
    useQueryClient();

  const { theme } =
    useAppTheme();

  /* =====================================================
     PARÁMETROS
  ===================================================== */

  const subjectId =
    typeof params.subjectId ===
    "string"
      ? params.subjectId
      : "";

  const subjectTitle =
    typeof params.subjectTitle ===
    "string"
      ? params.subjectTitle
      : "Materia";

  const topicId =
    typeof params.topicId ===
    "string"
      ? params.topicId
      : undefined;

  const topicTitle =
    typeof params.topicTitle ===
    "string"
      ? params.topicTitle
      : undefined;

  const editingQuestion =
    useMemo(
      () =>
        parseQuestion(
          params.questionData
        ),
      [params.questionData]
    );

  const isEditing =
    Boolean(
      editingQuestion?._id
    );

  /* =====================================================
     VALORES INICIALES
  ===================================================== */

  const initialValues =
    useMemo<
      Partial<QuestionFormValues>
    >(
      () => ({
        question:
          editingQuestion
            ?.question || "",

        type:
          editingQuestion
            ?.type ||
          "multiple",

        options:
          editingQuestion
            ?.options || [],

        correctOptionIndex:
          editingQuestion
            ?.correctOptionIndex,

        correctAnswer:
          editingQuestion
            ?.correctAnswer || "",

        explanation:
          editingQuestion
            ?.explanation || "",

        category:
          editingQuestion
            ?.category ||
          "general",

        difficulty:
          normalizeDifficulty(
            editingQuestion
              ?.difficulty
          ),

        points:
          editingQuestion
            ?.points ||
          10,
      }),
      [editingQuestion]
    );

  /* =====================================================
     GUARDAR
  ===================================================== */

  const saveMutation =
    useMutation({
      mutationFn: (
        values:
          QuestionFormValues
      ) => {
        if (!subjectId) {
          throw new Error(
            "No se recibió la materia."
          );
        }

        const payload = {
          subjectId,
          topicId,

          question:
            values.question,

          type:
            values.type,

          options:
            values.options,

          correctOptionIndex:
            values.correctOptionIndex,

          correctAnswer:
            values.correctAnswer,

          explanation:
            values.explanation,

          category:
            values.category,

          difficulty:
            values.difficulty,

          points:
            values.points,
        };

        if (
          editingQuestion?._id
        ) {
          return updateDerechoGameQuestion(
            editingQuestion._id,
            payload
          );
        }

        return createDerechoGameQuestion(
          payload
        );
      },

      onSuccess: async () => {
        /*
         * Esta queryKey invalida tanto la
         * lista general de la materia como
         * las listas filtradas por tema.
         */
        await queryClient.invalidateQueries({
          queryKey: [
            "derecho-game-questions",
            subjectId,
          ],
        });

        router.back();
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          isEditing
            ? "No se pudo actualizar"
            : "No se pudo crear",

          mutationError?.message ||
            "No se pudo guardar la pregunta."
        );
      },
    });

  /* =====================================================
     CONTEXTO INVÁLIDO
  ===================================================== */

  if (!subjectId) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          backgroundColor:
            theme.colors
              .surface
              .screen,
        }}
      >
        <ErrorState
          title="Materia no encontrada"
          message="No se recibió el identificador de la materia necesario para guardar la pregunta."
        />
      </View>
    );
  }

  const description =
    topicTitle
      ? `${subjectTitle} · ${topicTitle}`
      : subjectTitle;

  /* =====================================================
     INTERFAZ
  ===================================================== */

  return (
    <ScrollView
      style={{
        flex: 1,

        backgroundColor:
          theme.colors
            .surface
            .screen,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        paddingHorizontal:
          theme.spacing
            .screenPaddingHorizontal,

        paddingTop:
          theme.spacing
            .screenPaddingVertical,

        paddingBottom:
          theme.spacing.x4l,

        gap:
          theme.spacing
            .sectionGap,
      }}
    >
      <ScreenHeader
        title={
          isEditing
            ? "Editar pregunta"
            : "Nueva pregunta"
        }
        description={
          description
        }
      />

      <QuestionForm
        key={
          editingQuestion?._id ||
          "new-question"
        }
        initialValues={
          initialValues
        }
        submitting={
          saveMutation.isPending
        }
        submitLabel={
          isEditing
            ? "Guardar cambios"
            : "Crear pregunta"
        }
        submittingLabel="Guardando..."
        onSubmit={async (
          values
        ) => {
          await saveMutation.mutateAsync(
            values
          );
        }}
      />
    </ScrollView>
  );
}
