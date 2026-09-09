import React from "react";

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
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  listTopics,
} from "../../../../async/services/learningService";

import {
  createDerechoGameRoom,
} from "../../../../async/services/derechoGameService";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  ErrorState,
  ScreenHeader,
} from "../../../shared/molecules";

import CreateRoomForm, {
  type CreateRoomFormValues,
} from "../components/createRoomForm/CreateRoomForm";

export default function CreateRoomScreen() {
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

  const initialTopicId =
    typeof params.topicId ===
    "string"
      ? params.topicId
      : "";

  const topicTitle =
    typeof params.topicTitle ===
    "string"
      ? params.topicTitle
      : "";

  const initialImportBatchId =
    typeof params.importBatchId ===
    "string"
      ? params.importBatchId
      : "";

  /* =====================================================
     CONSULTA DE TEMAS
  ===================================================== */

  const topicsQuery = useQuery({
    queryKey: [
      "learning-topics",
      subjectId,
    ],

    enabled:
      Boolean(subjectId),

    queryFn: () =>
      listTopics(subjectId),
  });

  /* =====================================================
     CREAR SALA
  ===================================================== */

  const createMutation =
    useMutation({
      mutationFn: (
        values:
          CreateRoomFormValues
      ) => {
        if (!subjectId) {
          throw new Error(
            "No se recibió la materia."
          );
        }

        return createDerechoGameRoom({
          name:
            values.name,

          subjectId,

          topicId:
            values.topicId,

          importBatchId:
            values.importBatchId,

          maxPlayers:
            values.maxPlayers,

          maxRounds:
            values.maxRounds,

          visibility:
            values.visibility,
        });
      },

      onSuccess: async (
        room
      ) => {
        await queryClient.invalidateQueries({
          queryKey: [
            "derecho-game-rooms",
          ],
        });

        queryClient.setQueryData(
          [
            "derecho-game-room",
            room._id,
          ],

          room
        );

        router.replace({
          pathname:
            "/(derecho-game)/room" as any,

          params: {
            roomId:
              room._id,
          },
        });
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo crear la sala",

          mutationError?.message ||
            "Revisa los datos ingresados."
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
          message="No se recibió el identificador de la materia necesario para crear la sala."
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
        title="Crear sala"
        description={
          description
        }
      />

      <CreateRoomForm
        subjectTitle={
          topicTitle ||
          subjectTitle
        }
        initialTopicId={
          initialTopicId
        }
        initialImportBatchId={
          initialImportBatchId
        }
        topics={
          topicsQuery.data ??
          []
        }
        topicsLoading={
          topicsQuery.isLoading
        }
        topicsError={
          topicsQuery.isError
            ? (
                topicsQuery.error as any
              )?.message ||
              "No fue posible obtener los temas."
            : undefined
        }
        submitting={
          createMutation.isPending
        }
        onRetryTopics={() => {
          void topicsQuery.refetch();
        }}
        onSubmit={async (
          values
        ) => {
          await createMutation.mutateAsync(
            values
          );
        }}
      />
    </ScrollView>
  );
}
