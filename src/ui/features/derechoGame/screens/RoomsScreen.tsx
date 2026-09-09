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
  joinDerechoGameRoom,
  listDerechoGameRooms,
} from "../../../../async/services/derechoGameService";

import type {
  DerechoGameRoom,
  DerechoGameRoomScope,
} from "../../../../types/derechoGame";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  EmptyState,
  ErrorState,
  ScreenHeader,
  SegmentedControl,
} from "../../../shared/molecules";

import JoinRoomForm, {
  type JoinRoomFormValues,
} from "../components/joinRoomForm/JoinRoomForm";

import RoomCard from "../components/roomCard/RoomCard";

export default function RoomsScreen() {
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
      : "";

  const topicId =
    typeof params.topicId ===
    "string"
      ? params.topicId
      : "";

  const topicTitle =
    typeof params.topicTitle ===
    "string"
      ? params.topicTitle
      : "";

  const isGlobal =
    params.global === "true";

  const initialScope:
    DerechoGameRoomScope =
      params.scope === "available"
        ? "available"
        : "my";

  const [
    scope,
    setScope,
  ] =
    useState<DerechoGameRoomScope>(
      initialScope
    );

  /* =====================================================
     CONSULTA DE SALAS
  ===================================================== */

  const roomsQuery = useQuery({
    queryKey: [
      "derecho-game-rooms",
      scope,
      subjectId || null,
      topicId || null,
    ],

    queryFn: () =>
      listDerechoGameRooms({
        scope,

        subjectId:
          subjectId ||
          undefined,

        topicId:
          topicId ||
          undefined,
      }),

    refetchInterval: 4000,
  });

  /* =====================================================
     UNIRSE A UNA SALA
  ===================================================== */

  const joinMutation =
    useMutation({
      mutationFn: ({
        roomId,
        joinCode,
      }: JoinRoomFormValues) =>
        joinDerechoGameRoom(
          roomId,

          joinCode
            ? {
                joinCode:
                  joinCode.trim(),
              }
            : {}
        ),

      onSuccess: async (
        room
      ) => {
        queryClient.setQueryData(
          [
            "derecho-game-room",
            room._id,
          ],

          room
        );

        await queryClient.invalidateQueries({
          queryKey: [
            "derecho-game-rooms",
          ],
        });

        router.push({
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
          "No se pudo unir",

          mutationError?.message ||
            "Revisa el ID y el código de la sala."
        );
      },
    });

  /* =====================================================
     NAVEGACIÓN
  ===================================================== */

  const openRoom = (
    room: DerechoGameRoom
  ) => {
    router.push({
      pathname:
        "/(derecho-game)/room" as any,

      params: {
        roomId:
          room._id,
      },
    });
  };

  /* =====================================================
     TÍTULO
  ===================================================== */

  const getScreenTitle = () => {
    if (isGlobal) {
      return "Juegos disponibles";
    }

    if (topicTitle) {
      return `Juego · ${topicTitle}`;
    }

    if (subjectTitle) {
      return `Juego · ${subjectTitle}`;
    }

    return "Salas del juego";
  };

  const getDescription = () => {
    if (isGlobal) {
      return "Encuentra salas públicas de distintas materias o ingresa mediante un ID compartido.";
    }

    if (topicTitle) {
      return `Consulta las salas relacionadas con ${subjectTitle} · ${topicTitle}.`;
    }

    if (subjectTitle) {
      return `Consulta tus salas y las partidas públicas de ${subjectTitle}.`;
    }

    return "Consulta tus salas, busca partidas públicas o ingresa mediante un ID.";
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
        title={
          getScreenTitle()
        }
        description={
          getDescription()
        }
      />

      <SegmentedControl
        value={scope}
        onChange={setScope}
        options={[
          {
            label: "Mis salas",
            value: "my",
          },
          {
            label: "Disponibles",
            value: "available",
          },
        ]}
      />

      <JoinRoomForm
        submitting={
          joinMutation.isPending
        }
        onSubmit={async (
          values
        ) => {
          await joinMutation.mutateAsync(
            values
          );
        }}
      />

      <AppText variant="labelLg">
        {scope === "available"
          ? "Salas públicas disponibles"
          : "Mis salas"}
      </AppText>
    </View>
  );

  /* =====================================================
     ESTADOS
  ===================================================== */

  const renderEmptyContent = () => {
    if (
      roomsQuery.isLoading
    ) {
      return (
        <Loader label="Cargando salas..." />
      );
    }

    if (
      roomsQuery.isError
    ) {
      return (
        <ErrorState
          title="No se pudieron cargar las salas"
          message={
            (
              roomsQuery.error as any
            )?.message ||
            "No fue posible obtener las salas."
          }
          onRetry={() => {
            void roomsQuery.refetch();
          }}
        />
      );
    }

    if (
      scope === "available"
    ) {
      return (
        <EmptyState
          title="No hay salas disponibles"
          description={
            subjectTitle
              ? `Actualmente no hay salas públicas abiertas para ${subjectTitle}.`
              : "Actualmente no hay salas públicas abiertas para unirse."
          }
          iconName="groups"
        />
      );
    }

    return (
      <EmptyState
        title="Todavía no participas en salas"
        description="Crea una nueva sala o únete mediante el ID compartido por otro jugador."
        iconName="meeting-room"
      />
    );
  };

  /* =====================================================
     INTERFAZ
  ===================================================== */

  return (
    <FlatList
      data={
        roomsQuery.data ?? []
      }

      keyExtractor={(
        room
      ) => room._id}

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
        roomsQuery.isRefetching &&
        !roomsQuery.isLoading
      }

      onRefresh={() => {
        void roomsQuery.refetch();
      }}

      renderItem={({
        item,
      }) => {
        const joiningThisRoom =
          joinMutation.isPending &&
          joinMutation.variables
            ?.roomId === item._id;

        return (
          <RoomCard
            room={item}
            scope={scope}

            joining={
              joiningThisRoom
            }

            disabled={
              joinMutation.isPending &&
              !joiningThisRoom
            }

            onOpen={() => {
              openRoom(item);
            }}

            onJoin={() => {
              joinMutation.mutate({
                roomId:
                  item._id,
              });
            }}
          />
        );
      }}
    />
  );
}
