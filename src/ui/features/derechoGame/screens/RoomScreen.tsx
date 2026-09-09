import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  View,
} from "react-native";

import {
  useLocalSearchParams,
} from "expo-router";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  answerDerechoGameQuestion,
  getDerechoGameRoom,
  startDerechoGameRoom,
} from "../../../../async/services/derechoGameService";

import type {
  DerechoGameQuestion,
} from "../../../../types/derechoGame";

import {
  getDerechoGameUserId,
} from "../../../../types/derechoGame";

import {
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  Loader,
} from "../../../shared/atoms";

import {
  ErrorState,
} from "../../../shared/molecules";

import WaitingRoomView from "../components/waitingRoomView/WaitingRoomView";

import PlayingRoomView from "../components/playingRoomView/PlayingRoomView";

import FinishedRoomView from "../components/finishedRoomView/FinishedRoomView";

export default function RoomScreen() {
  const params =
    useLocalSearchParams();

  const queryClient =
    useQueryClient();

  const { theme } =
    useAppTheme();

  const roomId =
    typeof params.roomId ===
    "string"
      ? params.roomId
      : "";

  const userId = useAuthStore(
    (state) =>
      state.userId
  );

  const [
    selectedOptionIndex,
    setSelectedOptionIndex,
  ] =
    useState<number | null>(
      null
    );

  const [
    answerText,
    setAnswerText,
  ] = useState("");

  /* =====================================================
     OBTENER SALA
  ===================================================== */

  const roomQuery = useQuery({
    queryKey: [
      "derecho-game-room",
      roomId,
    ],

    enabled:
      Boolean(roomId),

    queryFn: () =>
      getDerechoGameRoom(
        roomId
      ),

    refetchInterval: (
      query
    ) => {
      const status =
        query.state.data
          ?.status;

      if (
        status === "finished"
      ) {
        return false;
      }

      return 2000;
    },
  });

  const room =
    roomQuery.data;

  /* =====================================================
     PREGUNTA ACTUAL
  ===================================================== */

  const currentQuestion =
    room?.currentQuestion &&
    typeof room.currentQuestion !==
      "string"
      ? (
          room.currentQuestion as DerechoGameQuestion
        )
      : undefined;

  const currentQuestionId =
    currentQuestion?._id ||
    "";

  useEffect(() => {
    setSelectedOptionIndex(
      null
    );

    setAnswerText("");
  }, [
    currentQuestionId,
  ]);

  /* =====================================================
     USUARIO Y TURNO
  ===================================================== */

  const isCreator =
    getDerechoGameUserId(
      room?.createdBy
    ) === userId;

  const isMyTurn =
    getDerechoGameUserId(
      room?.currentTurnUser
    ) === userId;

  /* =====================================================
     TOTAL DE TURNOS
  ===================================================== */

  const totalTurns =
    useMemo(() => {
      if (!room) {
        return 0;
      }

      const theoreticalTotal =
        room.maxRounds *
        room.players.length;

      const availableQuestions =
        room.questionIds
          ?.length || 0;

      if (
        availableQuestions <= 0
      ) {
        return theoreticalTotal;
      }

      return Math.min(
        theoreticalTotal,
        availableQuestions
      );
    }, [
      room,
    ]);

  const canStart =
    Boolean(isCreator) &&
    (
      room?.players.length ??
      0
    ) >= 2;

  /* =====================================================
     INICIAR PARTIDA
  ===================================================== */

  const startMutation =
    useMutation({
      mutationFn: () => {
        if (!roomId) {
          throw new Error(
            "No se recibió la sala."
          );
        }

        return startDerechoGameRoom(
          roomId
        );
      },

      onSuccess: (
        updatedRoom
      ) => {
        queryClient.setQueryData(
          [
            "derecho-game-room",
            roomId,
          ],

          updatedRoom
        );

        void queryClient.invalidateQueries({
          queryKey: [
            "derecho-game-rooms",
          ],
        });
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo iniciar",

          mutationError?.message ||
            "Revisa que existan al menos dos jugadores y suficientes preguntas."
        );
      },
    });

  /* =====================================================
     RESPONDER
  ===================================================== */

  const answerMutation =
    useMutation({
      mutationFn: async () => {
        if (!roomId) {
          throw new Error(
            "No se recibió la sala."
          );
        }

        if (!currentQuestion) {
          throw new Error(
            "No existe una pregunta actual."
          );
        }

        if (
          currentQuestion.type ===
          "short"
        ) {
          if (
            !answerText.trim()
          ) {
            throw new Error(
              "Escribe una respuesta."
            );
          }

          return answerDerechoGameQuestion(
            roomId,

            {
              answerText:
                answerText.trim(),
            }
          );
        }

        if (
          selectedOptionIndex ===
          null
        ) {
          throw new Error(
            "Selecciona una opción."
          );
        }

        return answerDerechoGameQuestion(
          roomId,

          {
            selectedOptionIndex,
          }
        );
      },

      onSuccess: async (
        response
      ) => {
        queryClient.setQueryData(
          [
            "derecho-game-room",
            roomId,
          ],

          response.room
        );

        await queryClient.invalidateQueries({
          queryKey: [
            "derecho-game-rooms",
          ],
        });

        let correctAnswer =
          response.result
            .correctAnswer ||
          "";

        if (
          !correctAnswer &&
          response.result
            .correctOptionIndex !==
            undefined
        ) {
          correctAnswer =
            currentQuestion
              ?.options?.[
                response.result
                  .correctOptionIndex
              ] || "";
        }

        const messages:
          string[] = [];

        if (
          response.result
            .isCorrect
        ) {
          messages.push(
            `Ganaste ${response.result.pointsAwarded} puntos.`
          );
        } else if (
          correctAnswer
        ) {
          messages.push(
            `Respuesta correcta: ${correctAnswer}`
          );
        } else {
          messages.push(
            "La respuesta no fue correcta."
          );
        }

        if (
          response.result
            .explanation
        ) {
          messages.push(
            response.result
              .explanation
          );
        }

        Alert.alert(
          response.result
            .isCorrect
            ? "Respuesta correcta"
            : "Respuesta incorrecta",

          messages.join(
            "\n\n"
          )
        );
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo responder",

          mutationError?.message ||
            "Intenta nuevamente."
        );
      },
    });

  /* =====================================================
     CARGA
  ===================================================== */

  if (
    roomQuery.isLoading
  ) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          backgroundColor:
            theme.colors
              .surface
              .screen,
        }}
      >
        <Loader label="Cargando sala..." />
      </View>
    );
  }

  /* =====================================================
     ERROR
  ===================================================== */

  if (
    !roomId ||
    roomQuery.isError ||
    !room
  ) {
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
          title="No se pudo abrir la sala"
          message={
            (
              roomQuery.error as any
            )?.message ||
            "La sala no existe o no tienes permiso para verla."
          }
          onRetry={
            roomId
              ? () => {
                  void roomQuery.refetch();
                }
              : undefined
          }
        />
      </View>
    );
  }

  /* =====================================================
     SALA EN ESPERA
  ===================================================== */

  if (
    room.status ===
    "waiting"
  ) {
    return (
      <WaitingRoomView
        room={room}
        currentUserId={
          userId
        }
        isCreator={
          isCreator
        }
        canStart={
          canStart
        }
        starting={
          startMutation.isPending
        }
        onStart={() => {
          startMutation.mutate();
        }}
      />
    );
  }

  /* =====================================================
     SALA FINALIZADA
  ===================================================== */

  if (
    room.status ===
    "finished"
  ) {
    return (
      <FinishedRoomView
        room={room}
        currentUserId={
          userId
        }
      />
    );
  }

  /* =====================================================
     SALA EN JUEGO
  ===================================================== */

  return (
    <PlayingRoomView
      room={room}

      currentQuestion={
        currentQuestion
      }

      currentUserId={
        userId
      }

      isMyTurn={
        isMyTurn
      }

      totalTurns={
        totalTurns
      }

      selectedOptionIndex={
        selectedOptionIndex
      }

      answerText={
        answerText
      }

      answering={
        answerMutation.isPending
      }

      onSelectOption={
        setSelectedOptionIndex
      }

      onChangeAnswerText={
        setAnswerText
      }

      onAnswer={() => {
        answerMutation.mutate();
      }}
    />
  );
}
