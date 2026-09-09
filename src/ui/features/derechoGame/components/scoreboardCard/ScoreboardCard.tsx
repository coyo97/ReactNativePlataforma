import React from "react";

import {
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

type RoomPlayer =
  DerechoGameRoom["players"][number];

type ScoreboardCardProps = {
  players: RoomPlayer[];

  currentUserId?: string | null;

  title?: string;

  detailed?: boolean;
};

export default function ScoreboardCard({
  players,

  currentUserId,

  title = "Clasificación",

  detailed = false,
}: ScoreboardCardProps) {
  const { theme } =
    useAppTheme();

  return (
    <AppCard
      variant="outlined"
      style={{
        gap: theme.spacing.md,
      }}
    >
      <AppText variant="labelLg">
        {title}
      </AppText>

      <View
        style={{
          gap: theme.spacing.sm,
        }}
      >
        {players.map(
          (
            player,
            index
          ) => {
            const playerId =
              getDerechoGameUserId(
                player.user
              );

            const isCurrentUser =
              playerId ===
              currentUserId;

            const isLeader =
              index === 0;

            return (
              <View
                key={`${playerId}-${index}`}
                style={{
                  flexDirection:
                    "row",

                  alignItems:
                    "center",

                  gap:
                    theme.spacing.md,

                  padding:
                    theme.spacing.md,

                  borderWidth: 1,

                  borderColor:
                    isCurrentUser
                      ? theme.colors
                          .border
                          .focus
                      : theme.colors
                          .border
                          .default,

                  borderRadius:
                    theme.radius.md,

                  backgroundColor:
                    isCurrentUser
                      ? theme.colors
                          .feedback
                          .infoSurface
                      : theme.colors
                          .surface
                          .subtle,
                }}
              >
                <View
                  style={{
                    width: 34,
                    height: 34,

                    alignItems:
                      "center",

                    justifyContent:
                      "center",

                    borderRadius:
                      theme.radius
                        .infinity,

                    backgroundColor:
                      isLeader
                        ? theme.colors
                            .brand
                            .primary
                        : theme.colors
                            .surface
                            .card,
                  }}
                >
                  <AppText
                    variant="labelSm"
                    style={{
                      color:
                        isLeader
                          ? theme.colors
                              .text
                              .inverse
                          : theme.colors
                              .text
                              .primary,
                    }}
                  >
                    {index + 1}
                  </AppText>
                </View>

                <View
                  style={{
                    flex: 1,

                    gap:
                      theme.spacing.xs,
                  }}
                >
                  <View
                    style={{
                      flexDirection:
                        "row",

                      alignItems:
                        "center",

                      flexWrap:
                        "wrap",

                      gap:
                        theme.spacing.xs,
                    }}
                  >
                    <AppText
                      variant="labelMd"
                    >
                      {getDerechoGameUsername(
                        player.user
                      )}
                    </AppText>

                    {isCurrentUser ? (
                      <AppBadge
                        label="Tú"
                        variant="accent"
                      />
                    ) : null}

                    {isLeader ? (
                      <AppBadge
                        label="Líder"
                        variant="success"
                      />
                    ) : null}
                  </View>

                  <AppText
                    variant="captionMd"
                    color="secondary"
                  >
                    {detailed
                      ? `Correctas: ${player.correct} · Incorrectas: ${player.wrong} · Mejor racha: ${player.bestStreak}`
                      : `Racha: ${player.streak} · Correctas: ${player.correct}`}
                  </AppText>
                </View>

                <AppText
                  variant="labelLg"
                  align="right"
                >
                  {player.score} pts
                </AppText>
              </View>
            );
          }
        )}
      </View>
    </AppCard>
  );
}
