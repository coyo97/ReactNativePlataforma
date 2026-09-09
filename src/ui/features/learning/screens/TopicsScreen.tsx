import React, {
  useState,
} from "react";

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
  createTopic,
  deleteTopic,
  listTopics,
  updateTopic,
} from "../../../../async/services/learningService";

import type {
  LearningTopic,
} from "../../../../types/learning";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  AppModal,
  EmptyState,
  ErrorState,
  ScreenHeader,
} from "../../../shared/molecules";

import TopicForm, {
  type TopicFormValues,
} from "../components/topicForm/TopicForm";

import TopicCard from "../components/topicCard/TopicCard";

export default function TopicsScreen() {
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
    typeof params.title ===
    "string"
      ? params.title
      : "Materia";

  /* =====================================================
     ESTADO DE EDICIÓN
  ===================================================== */

  const [
    editingTopic,
    setEditingTopic,
  ] =
    useState<LearningTopic | null>(
      null
    );

  /* =====================================================
     CONSULTA
  ===================================================== */

  const queryKey = [
    "learning-topics",
    subjectId,
  ] as const;

  const {
    data: topics = [],

    isLoading,
    isError,
    error,

    isRefetching,
    refetch,
  } = useQuery({
    queryKey,

    queryFn: () =>
      listTopics(subjectId),

    enabled:
      Boolean(subjectId),
  });

  const reloadTopics =
    async () => {
      await queryClient.invalidateQueries({
        queryKey,
      });
    };

  /* =====================================================
     CREAR TEMA
  ===================================================== */

  const createMutation =
    useMutation({
      mutationFn: (
        values: TopicFormValues
      ) => {
        if (!subjectId) {
          throw new Error(
            "No se recibió la materia"
          );
        }

        return createTopic({
          subjectId,

          title:
            values.title,
        });
      },

      onSuccess: async () => {
        await reloadTopics();
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo crear el tema",

          mutationError?.message ||
            "Revisa los datos ingresados."
        );
      },
    });

  /* =====================================================
     ACTUALIZAR TEMA
  ===================================================== */

  const updateMutation =
    useMutation({
      mutationFn: ({
        topicId,
        values,
      }: {
        topicId: string;
        values: TopicFormValues;
      }) =>
        updateTopic(
          topicId,
          {
            title:
              values.title,
          }
        ),

      onSuccess: async () => {
        setEditingTopic(null);

        await reloadTopics();
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo actualizar",

          mutationError?.message ||
            "No se pudo actualizar el tema."
        );
      },
    });

  /* =====================================================
     ELIMINAR TEMA
  ===================================================== */

  const deleteMutation =
    useMutation({
      mutationFn: (
        topicId: string
      ) =>
        deleteTopic(topicId),

      onSuccess: async () => {
        await reloadTopics();
      },
    });

  /* =====================================================
     NAVEGACIÓN
  ===================================================== */

  const openTopic = (
    topic: LearningTopic
  ) => {
    router.push({
      pathname:
        "/(learning)/topic-home",

      params: {
        subjectId,

        subjectTitle,

        topicId:
          topic._id,

        topicTitle:
          topic.title,
      },
    });
  };

  /*
   * El juego puede abrirse directamente
   * filtrado por materia y tema.
   */
  const openTopicGame = (
    topic: LearningTopic
  ) => {
    router.push({
      pathname:
        "/(derecho-game)/home" as any,

      params: {
        subjectId,

        subjectTitle,

        topicId:
          topic._id,

        topicTitle:
          topic.title,
      },
    });
  };

  /* =====================================================
     EDICIÓN
  ===================================================== */

  const openEdit = (
    topic: LearningTopic
  ) => {
    setEditingTopic(topic);
  };

  const closeEdit = () => {
    if (
      updateMutation.isPending
    ) {
      return;
    }

    setEditingTopic(null);
  };

  /* =====================================================
     ELIMINACIÓN
  ===================================================== */

  const executeDelete =
    async (
      topic: LearningTopic
    ) => {
      try {
        await deleteMutation.mutateAsync(
          topic._id
        );
      } catch (
        deletionError: any
      ) {
        Alert.alert(
          "No se puede eliminar",

          deletionError?.message ||
            "Este tema tiene documentos. Elimina primero sus documentos."
        );
      }
    };

  const askDelete = (
    topic: LearningTopic
  ) => {
    Alert.alert(
      "Eliminar tema",

      `¿Seguro que quieres eliminar "${topic.title}"?`,

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Eliminar",
          style: "destructive",

          onPress: () => {
            void executeDelete(
              topic
            );
          },
        },
      ]
    );
  };

  /* =====================================================
     ENCABEZADO
  ===================================================== */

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
        title={subjectTitle}
        description="Organiza la materia en temas para separar apuntes, documentos, repasos y bancos de preguntas."
      />

      <TopicForm
        submitting={
          createMutation.isPending
        }
        onSubmit={async (
          values
        ) => {
          await createMutation.mutateAsync(
            values
          );
        }}
      />

      <AppText variant="labelLg">
        Temas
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

    if (isLoading) {
      return (
        <Loader label="Cargando temas..." />
      );
    }

    if (isError) {
      return (
        <ErrorState
          title="No se pudieron cargar los temas"
          message={
            (error as any)?.message ||
            "No fue posible obtener los temas."
          }
          onRetry={() => {
            void refetch();
          }}
        />
      );
    }

    return (
      <EmptyState
        title="Todavía no hay temas"
        description="Crea el primer tema de esta materia para comenzar a organizar tus materiales."
        iconName="topic"
      />
    );
  };

  /* =====================================================
     INTERFAZ
  ===================================================== */

  return (
    <>
      <FlatList
        data={topics}

        keyExtractor={(
          item
        ) => item._id}

        style={{
          flex: 1,

          backgroundColor:
            theme.colors.surface.screen,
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
          isRefetching &&
          !isLoading
        }

        onRefresh={() => {
          void refetch();
        }}

        renderItem={({
          item,
        }) => {
          const deletingThisTopic =
            deleteMutation.isPending &&
            deleteMutation.variables ===
              item._id;

          return (
            <TopicCard
              topic={item}

              deleting={
                deletingThisTopic
              }

              disabled={
                updateMutation.isPending
              }

              onOpen={() =>
                openTopic(item)
              }

              onOpenGame={() =>
                openTopicGame(item)
              }

              onEdit={() =>
                openEdit(item)
              }

              onDelete={() =>
                askDelete(item)
              }
            />
          );
        }}
      />

      <AppModal
        visible={
          Boolean(editingTopic)
        }
        title="Editar tema"
        description="Modifica el nombre del tema."
        dismissible={
          !updateMutation.isPending
        }
        onClose={closeEdit}
      >
        {editingTopic ? (
          <TopicForm
            key={
              editingTopic._id
            }
            initialValues={{
              title:
                editingTopic.title ||
                "",
            }}
            submitting={
              updateMutation.isPending
            }
            submitLabel="Guardar cambios"
            submittingLabel="Guardando..."
            showContainer={false}
            showCancel
            resetAfterSubmit={false}
            onCancel={closeEdit}
            onSubmit={async (
              values
            ) => {
              await updateMutation.mutateAsync({
                topicId:
                  editingTopic._id,

                values,
              });
            }}
          />
        ) : null}
      </AppModal>
    </>
  );
}
