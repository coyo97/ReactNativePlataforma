import React from "react";

import {
  Alert,
  FlatList,
  View,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  deleteDerechoGameQuestion,
  listDerechoGameQuestions,
} from "../../../../async/services/derechoGameService";

import type {
  DerechoGameQuestion,
} from "../../../../types/derechoGame";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppButton,
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  EmptyState,
  ErrorState,
  ScreenHeader,
} from "../../../shared/molecules";

import QuestionCard from "../components/questionCard/QuestionCard";

export default function QuestionsScreen() {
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

  /* =====================================================
     CONSULTA
  ===================================================== */

  const queryKey = [
    "derecho-game-questions",
    subjectId,
    topicId ?? null,
  ] as const;

  const questionsQuery =
    useQuery({
      queryKey,

      enabled:
        Boolean(subjectId),

      queryFn: () =>
        listDerechoGameQuestions({
          subjectId,
          topicId,
          isActive: true,
        }),
    });

  /* =====================================================
     DESACTIVAR PREGUNTA
  ===================================================== */

  const deleteMutation =
    useMutation({
      mutationFn: (
        questionId: string
      ) =>
        deleteDerechoGameQuestion(
          questionId
        ),

      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey,
        });
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo desactivar",

          mutationError?.message ||
            "No se pudo desactivar la pregunta."
        );
      },
    });

  /* =====================================================
     NAVEGACIÓN
  ===================================================== */

  const openCreate = () => {
    router.push({
      pathname:
        "/(derecho-game)/question-form" as any,

      params: {
        subjectId,
        subjectTitle,

        ...(topicId
          ? { topicId }
          : {}),

        ...(topicTitle
          ? { topicTitle }
          : {}),
      },
    });
  };

  const openEdit = (
    question: DerechoGameQuestion
  ) => {
    router.push({
      pathname:
        "/(derecho-game)/question-form" as any,

      params: {
        subjectId,
        subjectTitle,

        ...(topicId
          ? { topicId }
          : {}),

        ...(topicTitle
          ? { topicTitle }
          : {}),

        questionData:
          JSON.stringify(
            question
          ),
      },
    });
  };

  /* =====================================================
     CONFIRMACIÓN
  ===================================================== */

  const askDeactivate = (
    question: DerechoGameQuestion
  ) => {
    Alert.alert(
      "Desactivar pregunta",

      `¿Quieres desactivar "${question.question}"?`,

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Desactivar",
          style: "destructive",

          onPress: () => {
            deleteMutation.mutate(
              question._id
            );
          },
        },
      ]
    );
  };

  /* =====================================================
     ENCABEZADO
  ===================================================== */

  const description =
    topicTitle
      ? `${subjectTitle} · ${topicTitle}`
      : subjectTitle;

  const renderHeader = () => (
    <View
      style={{
        gap:
          theme.spacing.sectionGap,

        marginBottom:
          theme.spacing.sectionGap,
      }}
    >
      <ScreenHeader
        title="Banco de preguntas"
        description={description}
      />

      <AppButton
        label="Crear pregunta"
        fullWidth
        onPress={openCreate}
      />

      <AppText variant="labelLg">
        Preguntas activas
      </AppText>
    </View>
  );

  /* =====================================================
     ESTADOS
  ===================================================== */

  const renderEmptyContent = () => {
    if (!subjectId) {
      return (
        <ErrorState
          title="Materia no encontrada"
          message="No se recibió el identificador de la materia."
        />
      );
    }

    if (
      questionsQuery.isLoading
    ) {
      return (
        <Loader label="Cargando preguntas..." />
      );
    }

    if (
      questionsQuery.isError
    ) {
      return (
        <ErrorState
          title="No se pudieron cargar las preguntas"
          message={
            (
              questionsQuery.error as any
            )?.message ||
            "No fue posible obtener el banco de preguntas."
          }
          onRetry={() => {
            void questionsQuery.refetch();
          }}
        />
      );
    }

    return (
      <EmptyState
        title="Todavía no existen preguntas"
        description={
          topicTitle
            ? "Crea la primera pregunta de este tema o importa un banco desde un archivo TXT."
            : "Crea la primera pregunta de esta materia o importa un banco desde un archivo TXT."
        }
        iconName="quiz"
        actionLabel="Crear pregunta"
        onAction={openCreate}
      />
    );
  };

  /* =====================================================
     INTERFAZ
  ===================================================== */

  return (
    <FlatList
      data={
        questionsQuery.data ??
        []
      }

      keyExtractor={(
        item
      ) => item._id}

      style={{
        flex: 1,

        backgroundColor:
          theme.colors
            .surface
            .screen,
      }}

      contentContainerStyle={{
        flexGrow: 1,

        paddingHorizontal:
          theme.spacing
            .screenPaddingHorizontal,

        paddingTop:
          theme.spacing
            .screenPaddingVertical,

        paddingBottom:
          theme.spacing.x4l,
      }}

      keyboardShouldPersistTaps="handled"

      ListHeaderComponent={
        renderHeader
      }

      ListEmptyComponent={
        renderEmptyContent
      }

      ItemSeparatorComponent={() => (
        <View
          style={{
            height:
              theme.spacing.itemGap,
          }}
        />
      )}

      refreshing={
        questionsQuery.isRefetching &&
        !questionsQuery.isLoading
      }

      onRefresh={() => {
        void questionsQuery.refetch();
      }}

      renderItem={({
        item,
      }) => {
        const deactivatingThisQuestion =
          deleteMutation.isPending &&
          deleteMutation.variables ===
            item._id;

        return (
          <QuestionCard
            question={item}

            deactivating={
              deactivatingThisQuestion
            }

            disabled={
              deleteMutation.isPending &&
              !deactivatingThisQuestion
            }

            onEdit={() => {
              openEdit(item);
            }}

            onDeactivate={() => {
              askDeactivate(item);
            }}
          />
        );
      }}
    />
  );
}
