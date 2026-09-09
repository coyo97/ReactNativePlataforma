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
  AppButton,
  AppCard,
  AppText,
} from "../../../../shared/atoms";

import {
  InfoCallout,
  KeyValueList,
  ScreenHeader,
} from "../../../../shared/molecules";

type WaitingRoomViewProps = {
  room: DerechoGameRoom;

  currentUserId?: string | null;

  isCreator: boolean;
  canStart: boolean;

  starting?: boolean;

  onStart: () => void;
};

export default function WaitingRoomView({
  room,

  currentUserId,

  isCreator,
  canStart,

  starting = false,

  onStart,
}: WaitingRoomViewProps) {
  const { theme } =
    useAppTheme();

  const currentMaximumTurns =
    room.maxRounds *
    room.players.length;

  const isPrivate =
    room.visibility ===
    "private";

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
        title={room.name}
        description="La sala está esperando jugadores."
      />

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",

          gap: theme.spacing.xs,
        }}
      >
        <AppBadge
          label="Esperando jugadores"
          variant="warning"
        />

        <AppBadge
          label={
            isPrivate
              ? "Sala privada"
              : "Sala pública"
          }
          variant={
            isPrivate
              ? "accent"
              : "info"
          }
        />
      </View>

      <AppCard
        variant="outlined"
        style={{
          gap: theme.spacing.sm,
        }}
      >
        <AppText variant="labelLg">
          Acceso a la sala
        </AppText>

        <View
          style={{
            gap: theme.spacing.xs,
          }}
        >
          <AppText
            variant="captionMd"
            color="secondary"
          >
            ID de la sala
          </AppText>

          <AppText
            variant="bodyMd"
            selectable
          >
            {room._id}
          </AppText>
        </View>

        {isPrivate &&
        room.joinCode ? (
          <View
            style={{
              gap:
                theme.spacing.xs,

              marginTop:
                theme.spacing.sm,

              padding:
                theme.spacing.md,

              borderRadius:
                theme.radius.md,

              backgroundColor:
                theme.colors
                  .feedback
                  .infoSurface,
            }}
          >
            <AppText
              variant="captionMd"
              color="secondary"
            >
              Código privado
            </AppText>

            <AppText
              variant="h3"
              selectable
              style={{
                letterSpacing: 4,
              }}
            >
              {room.joinCode}
            </AppText>
          </View>
        ) : null}

        <InfoCallout
          variant="info"
          message={
            isPrivate
              ? "Comparte el ID y el código con los jugadores invitados."
              : "Comparte el ID o pide a los demás estudiantes que busquen esta sala en Juegos disponibles."
          }
        />
      </AppCard>

      <AppCard
        variant="outlined"
        style={{
          gap: theme.spacing.sm,
        }}
      >
        <AppText variant="labelLg">
          Configuración
        </AppText>

        <KeyValueList
          items={[
            {
              label: "Jugadores",
              value: `${room.players.length}/${room.maxPlayers}`,
            },
            {
              label:
                "Vueltas por jugador",
              value: room.maxRounds,
            },
            {
              label:
                "Turnos previstos actualmente",
              value:
                currentMaximumTurns,
            },
          ]}
        />
      </AppCard>

      <View
        style={{
          gap: theme.spacing.sm,
        }}
      >
        <AppText variant="labelLg">
          Jugadores
        </AppText>

        {room.players.map(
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

            return (
              <AppCard
                key={`${playerId}-${index}`}
                variant="subtle"
                style={{
                  flexDirection:
                    "row",

                  alignItems:
                    "center",

                  gap:
                    theme.spacing.md,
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
                      theme.colors
                        .surface
                        .card,
                  }}
                >
                  <AppText variant="labelSm">
                    {index + 1}
                  </AppText>
                </View>

                <AppText
                  variant="labelMd"
                  style={{
                    flex: 1,
                  }}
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
              </AppCard>
            );
          }
        )}
      </View>

      {isCreator ? (
        <View
          style={{
            gap: theme.spacing.md,
          }}
        >
          {!canStart ? (
            <InfoCallout
              variant="warning"
              message="Se necesitan al menos dos jugadores para iniciar la partida."
            />
          ) : null}

          <AppButton
            label="Iniciar partida"
            fullWidth
            loading={starting}
            disabled={!canStart}
            onPress={onStart}
          />
        </View>
      ) : (
        <InfoCallout
          variant="neutral"
          message="Esperando a que el creador inicie la partida."
          iconName="hourglass-empty"
        />
      )}
    </ScrollView>
  );
}
