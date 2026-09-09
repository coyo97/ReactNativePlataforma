import React, {
  useState,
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
  importDerechoGameTxt,
} from "../../../../async/services/derechoGameService";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  ErrorState,
  ScreenHeader,
} from "../../../shared/molecules";

import ImportTxtForm, {
  type ImportTxtFormValues,
} from "../components/importTxtForm/ImportTxtForm";

export default function ImportTxtScreen() {
  const router = useRouter();

  const params =
    useLocalSearchParams();

  const queryClient =
    useQueryClient();

  const { theme } =
    useAppTheme();

  const [
    progress,
    setProgress,
  ] = useState(0);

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
     IMPORTAR
  ===================================================== */

  const importMutation =
    useMutation({
      mutationFn: async (
        values:
          ImportTxtFormValues
      ) => {
        if (!subjectId) {
          throw new Error(
            "No se recibió la materia."
          );
        }

        const formData =
          new FormData();

        formData.append(
          "subjectId",
          subjectId
        );

        if (topicId) {
          formData.append(
            "topicId",
            topicId
          );
        }

        formData.append(
          "title",

          values.title ||
            values.file?.name.replace(
              /\.txt$/i,
              ""
            ) ||
            "Banco de preguntas"
        );

        formData.append(
          "category",
          values.category
        );

        formData.append(
          "difficulty",
          values.difficulty
        );

        formData.append(
          "points",
          String(values.points)
        );

        formData.append(
          "optionCount",
          String(
            values.optionCount
          )
        );

        formData.append(
          "isPublic",
          String(values.isPublic)
        );

        if (values.file) {
          formData.append(
            "file",

            {
              uri:
                values.file.uri,

              name:
                values.file.name,

              type:
                values.file.mimeType ||
                "text/plain",
            } as any
          );
        } else {
          formData.append(
            "text",
            values.text
          );
        }

        setProgress(0);

        return importDerechoGameTxt(
          formData,
          setProgress
        );
      },

      onSuccess: async (
        response
      ) => {
        setProgress(100);

        /*
         * Al no usar exact:true, también
         * se invalidan las consultas que
         * incluyan el topicId.
         */
        await queryClient.invalidateQueries({
          queryKey: [
            "derecho-game-questions",
            subjectId,
          ],
        });

        const importedQuestions =
          response.import
            .importedQuestions;

        Alert.alert(
          "Importación terminada",

          `${importedQuestions} preguntas fueron importadas correctamente.`,

          [
            {
              text: "Ver preguntas",

              onPress: () => {
                router.replace({
                  pathname:
                    "/(derecho-game)/questions" as any,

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
              },
            },

            {
              text: "Crear sala",

              onPress: () => {
                router.replace({
                  pathname:
                    "/(derecho-game)/create-room" as any,

                  params: {
                    subjectId,
                    subjectTitle,

                    importBatchId:
                      response.import._id,

                    ...(topicId
                      ? { topicId }
                      : {}),

                    ...(topicTitle
                      ? { topicTitle }
                      : {}),
                  },
                });
              },
            },
          ]
        );
      },

      onError: (
        mutationError: any
      ) => {
        setProgress(0);

        Alert.alert(
          "No se pudo importar",

          mutationError?.message ||
            "No se pudo importar el archivo."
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

          justifyContent: "center",

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          backgroundColor:
            theme.colors.surface.screen,
        }}
      >
        <ErrorState
          title="Materia no encontrada"
          message="No se recibió el identificador de la materia necesario para importar las preguntas."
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
          theme.colors.surface.screen,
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
          theme.spacing.sectionGap,
      }}
    >
      <ScreenHeader
        title="Importar preguntas TXT"
        description={description}
      />

      <ImportTxtForm
        submitting={
          importMutation.isPending
        }
        progress={progress}
        onSubmit={async (
          values
        ) => {
          await importMutation.mutateAsync(
            values
          );
        }}
      />
    </ScrollView>
  );
}
