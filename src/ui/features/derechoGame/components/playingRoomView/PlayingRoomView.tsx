import React from "react";

import {
  ScrollView,
  View,
} from "react-native";

import type {
  DerechoGameQuestion,
  DerechoGameRoom,
} from "../../../../../types/derechoGame";

import {
  getDerechoGameUsername,
} from "../../../../../types/derechoGame";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppBadge,
  AppButton,
  AppCard,
  AppInput,
  AppText,
} from "../../../../shared/atoms";

import {
  InfoCallout,
  KeyValueList,
  OptionCardGroup,
  ScreenHeader,
} from "../../../../shared/molecules";

import ScoreboardCard from "../scoreboardCard/ScoreboardCard";

type PlayingRoomViewProps = {
  room: DerechoGameRoom;

  currentQuestion?: DerechoGameQuestion;

  currentUserId?: string | null;

  isMyTurn: boolean;

  totalTurns: number;

  selectedOptionIndex: number | null;
  answerText: string;

  answering?: boolean;

  onSelectOption: (
    index: number
  ) => void;

  onChangeAnswerText: (
    value: string
  ) => void;

  onAnswer: () => void;
};

function getQuestionTypeLabel(
  type:
    | DerechoGameQuestion["type"]
    | undefined
): string {
  switch (type) {
    case "true_false":
      return "Verdadero o falso";

    case "short":
      return "Respuesta corta";

    case "multiple":
    default:
      return "Opciones múltiples";
  }
}

export default function PlayingRoomView({
  room,

  currentQuestion,

  currentUserId,

  isMyTurn,

  totalTurns,

  selectedOptionIndex,
  answerText,

  answering = false,

  onSelectOption,
  onChangeAnswerText,
  onAnswer,
}: PlayingRoomViewProps) {
  const { theme } =
    useAppTheme();

  const sortedPlayers = [
    ...room.players,
  ].sort(
    (
      playerA,
      playerB
    ) =>
      playerB.score -
      playerA.score
  );

  const optionValue =
    selectedOptionIndex ===
    null
      ? ""
      : String(
          selectedOptionIndex
        );

  const optionItems =
    currentQuestion
      ?.options?.map(
        (
          option,
          index
        ) => ({
          value:
            String(index),

          label: `${
            index + 1
          }. ${option}`,
        })
      ) ?? [];

  const canAnswer =
    Boolean(
      currentQuestion &&
        isMyTurn &&
        (
          currentQuestion.type ===
          "short"
            ? answerText.trim()
                .length > 0
            : selectedOptionIndex !==
              null
        )
    );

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
        title={room.name}
        description={`Turno ${
          room.round || 1
        } de ${totalTurns}`}
      />

      <AppCard variant="subtle">
        <KeyValueList
          items={[
            {
              label:
                "Vueltas por jugador",
              value:
                room.maxRounds,
            },
            {
              label: "Jugadores",
              value:
                room.players.length,
            },
            {
              label:
                "Turno actual",
              value:
                getDerechoGameUsername(
                  room.currentTurnUser
                ),
            },
          ]}
        />
      </AppCard>

      <ScoreboardCard
        players={sortedPlayers}
        currentUserId={
          currentUserId
        }
      />

      <AppCard
        variant="outlined"
        style={{
          gap: theme.spacing.md,
        }}
      >
        <View
          style={{
            flexDirection: "row",

            alignItems: "center",
            justifyContent:
              "space-between",

            flexWrap: "wrap",

            gap: theme.spacing.sm,
          }}
        >
          <View
            style={{
              flex: 1,

              gap:
                theme.spacing.xs,
            }}
          >
            <AppText
              variant="captionMd"
              color="secondary"
            >
              Turno de
            </AppText>

            <AppText variant="labelLg">
              {getDerechoGameUsername(
                room.currentTurnUser
              )}
              {isMyTurn
                ? " (Tú)"
                : ""}
            </AppText>
          </View>

          <AppBadge
            label={
              isMyTurn
                ? "Tu turno"
                : "Esperando"
            }
            variant={
              isMyTurn
                ? "success"
                : "warning"
            }
          />
        </View>
      </AppCard>

      {!currentQuestion ? (
        <InfoCallout
          variant="neutral"
          title="Preparando pregunta"
          message="Esperando la siguiente pregunta. La sala se actualizará automáticamente."
          iconName="hourglass-empty"
        />
      ) : (
        <>
          <AppCard
            variant="elevated"
            style={{
              gap:
                theme.spacing.md,
            }}
          >
            <View
              style={{
                flexDirection:
                  "row",

                flexWrap: "wrap",

                gap:
                  theme.spacing.xs,
              }}
            >
              <AppBadge
                label={getQuestionTypeLabel(
                  currentQuestion.type
                )}
                variant="info"
              />

              <AppBadge
                label={`${
                  currentQuestion.points ||
                  10
                } puntos`}
                variant="accent"
              />
            </View>

            <AppText variant="h3">
              {
                currentQuestion.question
              }
            </AppText>
          </AppCard>

          {!isMyTurn ? (
            <InfoCallout
              variant="neutral"
              title="Espera tu turno"
              message="Otro jugador está respondiendo. La sala se actualizará automáticamente."
              iconName="groups"
            />
          ) : currentQuestion.type ===
            "short" ? (
            <AppInput
              label="Tu respuesta"
              value={answerText}
              onChangeText={
                onChangeAnswerText
              }
              placeholder="Escribe tu respuesta"
              disabled={answering}
              multiline
              numberOfLines={4}
              inputStyle={{
                minHeight: 110,
              }}
            />
          ) : optionItems.length >
            0 ? (
            <View
              style={{
                gap:
                  theme.spacing.sm,
              }}
            >
              <AppText variant="labelSm">
                Selecciona una opción
              </AppText>

              <OptionCardGroup
                value={optionValue}
                disabled={answering}
                onChange={(
                  value
                ) => {
                  onSelectOption(
                    Number(value)
                  );
                }}
                options={
                  optionItems
                }
              />
            </View>
          ) : (
            <InfoCallout
              variant="warning"
              title="Pregunta sin opciones"
              message="Esta pregunta no tiene opciones configuradas correctamente."
            />
          )}

          {isMyTurn ? (
            <AppButton
              label="Responder"
              fullWidth
              loading={answering}
              disabled={
                !canAnswer
              }
              onPress={onAnswer}
            />
          ) : null}
        </>
      )}
    </ScrollView>
  );
}
