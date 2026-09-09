import React from "react";

import {
  ScrollView,
  View,
} from "react-native";

import type {
  DerechoGameRoom,
} from "../../../../../types/derechoGame";

import {
  getDerechoGameUserId,
  getDerechoGameUsername,
} from "../../../../../types/derechoGame";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppBadge,
  AppCard,
  AppText,
} from "../../../../shared/atoms";

import {
  InfoCallout,
  ScreenHeader,
} from "../../../../shared/molecules";

import ScoreboardCard from "../scoreboardCard/ScoreboardCard";

type FinishedRoomViewProps = {
  room: DerechoGameRoom;

  currentUserId?: string | null;
};

export default function FinishedRoomView({
  room,

  currentUserId,
}: FinishedRoomViewProps) {
  const { theme } =
    useAppTheme();

  const winners =
    room.winnerUsers ?? [];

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

  return (
    <ScrollView
      style={{
        flex: 1,

        backgroundColor:
          theme.colors
            .surface
            .screen,
      }}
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
        title="Partida finalizada"
        description={room.name}
      />

      {winners.length > 0 ? (
        <AppCard
          variant="elevated"
          style={{
            gap: theme.spacing.md,
          }}
        >
          <View
            style={{
              flexDirection: "row",

              alignItems: "center",

              gap: theme.spacing.sm,
            }}
          >
            <AppText variant="h3">
              {winners.length > 1
                ? "Ganadores"
                : "Ganador"}
            </AppText>

            <AppBadge
              label="Resultado"
              variant="success"
            />
          </View>

          <View
            style={{
              gap: theme.spacing.sm,
            }}
          >
            {winners.map(
              (
                winner,
                index
              ) => {
                const winnerId =
                  getDerechoGameUserId(
                    winner
                  );

                const isCurrentUser =
                  winnerId ===
                  currentUserId;

                return (
                  <View
                    key={`${winnerId}-${index}`}
                    style={{
                      flexDirection:
                        "row",

                      alignItems:
                        "center",

                      gap:
                        theme.spacing.md,

                      padding:
                        theme.spacing.md,

                      borderRadius:
                        theme.radius.md,

                      backgroundColor:
                        theme.colors
                          .feedback
                          .successSurface,
                    }}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,

                        alignItems:
                          "center",

                        justifyContent:
                          "center",

                        borderRadius:
                          theme.radius
                            .infinity,

                        backgroundColor:
                          theme.colors
                            .brand
                            .primary,
                      }}
                    >
                      <AppText
                        variant="labelSm"
                        color="inverse"
                      >
                        {index + 1}
                      </AppText>
                    </View>

                    <AppText
                      variant="labelLg"
                      style={{
                        flex: 1,
                      }}
                    >
                      {getDerechoGameUsername(
                        winner
                      )}
                    </AppText>

                    {isCurrentUser ? (
                      <AppBadge
                        label="Tú"
                        variant="accent"
                      />
                    ) : null}
                  </View>
                );
              }
            )}
          </View>
        </AppCard>
      ) : (
        <InfoCallout
          variant="neutral"
          message="La partida terminó sin un ganador registrado."
        />
      )}

      <ScoreboardCard
        title="Resultados finales"
        players={sortedPlayers}
        currentUserId={
          currentUserId
        }
        detailed
      />
    </ScrollView>
  );
}
