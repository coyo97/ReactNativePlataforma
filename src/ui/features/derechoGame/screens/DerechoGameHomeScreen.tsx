import React from "react";

import {
  ScrollView,
  View,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  ActionCard,
  ErrorState,
  ScreenHeader,
} from "../../../shared/molecules";

type NavigationParams =
  Record<string, string>;

export default function DerechoGameHomeScreen() {
  const router = useRouter();

  const params =
    useLocalSearchParams();

  const { theme } =
    useAppTheme();

  /* =====================================================
     PARÁMETROS DEL CONTEXTO
  ===================================================== */

  const subjectId =
    typeof params.subjectId === "string"
      ? params.subjectId
      : "";

  const subjectTitle =
    typeof params.subjectTitle === "string"
      ? params.subjectTitle
      : "Materia";

  const topicId =
    typeof params.topicId === "string"
      ? params.topicId
      : "";

  const topicTitle =
    typeof params.topicTitle === "string"
      ? params.topicTitle
      : "";

  /* =====================================================
     NAVEGACIÓN
  ===================================================== */

  const navigate = (
    pathname: string,
    extraParams: NavigationParams = {}
  ) => {
    router.push({
      pathname: pathname as any,

      params: {
        subjectId,
        subjectTitle,

        ...(topicId
          ? { topicId }
          : {}),

        ...(topicTitle
          ? { topicTitle }
          : {}),

        ...extraParams,
      },
    });
  };

  const openQuestions = () => {
    navigate(
      "/(derecho-game)/questions"
    );
  };

  const openImportTxt = () => {
    navigate(
      "/(derecho-game)/import-txt"
    );
  };

  const openCreateRoom = () => {
    navigate(
      "/(derecho-game)/create-room"
    );
  };

  const openMyRooms = () => {
    navigate(
      "/(derecho-game)/rooms",
      {
        scope: "my",
      }
    );
  };

  const openAvailableRooms = () => {
    navigate(
      "/(derecho-game)/rooms",
      {
        scope: "available",
      }
    );
  };

  /* =====================================================
     VALIDACIÓN DEL CONTEXTO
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
          message="No se recibió el identificador de la materia para abrir el módulo de juegos."
        />
      </View>
    );
  }

  /* =====================================================
     DESCRIPCIÓN DEL CONTEXTO
  ===================================================== */

  const contextDescription =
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
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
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
        title="Juego de Derecho"
        description={contextDescription}
      />

      <ActionCard
        title="Banco de preguntas"
        description={
          topicTitle
            ? "Administra las preguntas creadas para este tema."
            : "Crea, edita, revisa y desactiva las preguntas de esta materia."
        }
        actionLabel="Administrar preguntas"
        iconName="quiz"
        variant="surface"
        onPress={openQuestions}
      />

      <ActionCard
        title="Importar archivo TXT"
        description="Carga muchas preguntas y respuestas desde un archivo de texto y conviértelas en opciones múltiples."
        actionLabel="Seleccionar archivo"
        iconName="upload-file"
        variant="surface"
        onPress={openImportTxt}
      />

      <ActionCard
        title="Crear sala"
        description="Configura la visibilidad, cantidad de jugadores, rondas y banco de preguntas de la partida."
        actionLabel="Configurar nueva sala"
        iconName="add-circle-outline"
        variant="primary"
        onPress={openCreateRoom}
      />

      <ActionCard
        title="Mis salas"
        description="Revisa las salas que creaste o a las que ya te uniste y continúa las partidas pendientes."
        actionLabel="Ver mis salas"
        iconName="meeting-room"
        variant="subtle"
        onPress={openMyRooms}
      />

      <ActionCard
        title="Salas disponibles"
        description={
          topicTitle
            ? "Busca salas públicas disponibles relacionadas con este tema."
            : "Busca salas públicas disponibles de esta materia y únete a una partida."
        }
        actionLabel="Buscar partidas"
        iconName="groups"
        variant="surface"
        onPress={openAvailableRooms}
      />
    </ScrollView>
  );
}
