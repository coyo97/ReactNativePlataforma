import React from "react";

import {
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  DerechoGameRoom,
  DerechoGameRoomScope,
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
  getRoomStatusLabel,
  getRoomStatusVariant,
  getRoomVisibilityLabel,
  getRoomVisibilityVariant,
} from "../../utils/roomLabels";

type RoomCardProps = {
  room: DerechoGameRoom;
  scope: DerechoGameRoomScope;

  joining?: boolean;
  disabled?: boolean;

  onOpen: () => void;
  onJoin: () => void;
};

export default function RoomCard({
  room,
  scope,

  joining = false,
  disabled = false,

  onOpen,
  onJoin,
}: RoomCardProps) {
  const { theme } =
    useAppTheme();

  const isAvailable =
    scope === "available";

  const playerCount =
    room.players?.length ?? 0;

  const currentMaximumTurns =
    room.maxRounds *
    playerCount;

  const isFull =
    playerCount >=
    room.maxPlayers;

  return (
    <AppCard variant="elevated">
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",

          gap:
            theme.spacing.md,
        }}
      >
        <View
          style={{
            width: 46,
            height: 46,

            alignItems: "center",
            justifyContent: "center",

            borderRadius:
              theme.radius.md,

            backgroundColor:
              theme.colors.surface.subtle,
          }}
        >
          <MaterialIcons
            name="sports-esports"
            size={25}
            color={
              theme.colors.icon.accent
            }
          />
        </View>

        <View
          style={{
            flex: 1,
            gap:
              theme.spacing.sm,
          }}
        >
          <AppText variant="labelLg">
            {room.name}
          </AppText>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",

              gap:
                theme.spacing.xs,
            }}
          >
            <AppBadge
              label={getRoomStatusLabel(
                room.status
              )}
              variant={getRoomStatusVariant(
                room.status
              )}
            />

            <AppBadge
              label={getRoomVisibilityLabel(
                room.visibility
              )}
              variant={getRoomVisibilityVariant(
                room.visibility
              )}
            />

            {isFull ? (
              <AppBadge
                label="Sala llena"
                variant="error"
              />
            ) : null}
          </View>
        </View>
      </View>

      <View
        style={{
          marginTop:
            theme.spacing.md,

          padding:
            theme.spacing.md,

          gap:
            theme.spacing.sm,

          borderRadius:
            theme.radius.md,

          backgroundColor:
            theme.colors.surface.subtle,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",

            gap:
              theme.spacing.md,
          }}
        >
          <AppText
            variant="bodySm"
            color="secondary"
          >
            Jugadores
          </AppText>

          <AppText variant="labelSm">
            {playerCount}/{room.maxPlayers}
          </AppText>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",

            gap:
              theme.spacing.md,
          }}
        >
          <AppText
            variant="bodySm"
            color="secondary"
          >
            Vueltas por jugador
          </AppText>

          <AppText variant="labelSm">
            {room.maxRounds}
          </AppText>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",

            gap:
              theme.spacing.md,
          }}
        >
          <AppText
            variant="bodySm"
            color="secondary"
          >
            Turnos máximos actuales
          </AppText>

          <AppText variant="labelSm">
            {currentMaximumTurns}
          </AppText>
        </View>
      </View>

      <AppButton
        label={
          isAvailable
            ? "Unirme a la sala"
            : "Abrir sala"
        }
        loading={joining}
        disabled={
          disabled ||
          (
            isAvailable &&
            isFull
          )
        }
        fullWidth
        appearance={
          isAvailable
            ? "solid"
            : "outline"
        }
        onPress={
          isAvailable
            ? onJoin
            : onOpen
        }
        style={{
          marginTop:
            theme.spacing.md,
        }}
      />
    </AppCard>
  );
}
