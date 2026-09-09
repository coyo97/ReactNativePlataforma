import React from "react";

import {
  ScrollView,
  View,
} from "react-native";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppText,
} from "../../../../shared/atoms";

import {
  ActionCard,
} from "../../../../shared/molecules";

type GamesSectionProps = {
  onOpenAvailableGames: () => void;
};

export default function GamesSection({
  onOpenAvailableGames,
}: GamesSectionProps) {
  const { theme } =
    useAppTheme();

  return (
    <ScrollView
      style={{
        flex: 1,
      }}
      contentContainerStyle={{
        paddingHorizontal:
          theme.spacing
            .screenPaddingHorizontal,

        paddingTop:
          theme.spacing.md,

        paddingBottom:
          theme.spacing.x4l,
      }}
      showsVerticalScrollIndicator={
        false
      }
    >
      <View
        style={{
          gap:
            theme.spacing.sectionGap,
        }}
      >
        <View
          style={{
            gap:
              theme.spacing.xs,
          }}
        >
          <AppText variant="labelLg">
            Jugar
          </AppText>

          <AppText
            variant="bodySm"
            color="secondary"
          >
            Busca salas públicas y
            participa aunque todavía
            no tengas carreras o
            materias creadas.
          </AppText>
        </View>

        <ActionCard
          title="Salas disponibles"
          description="Explora las partidas públicas disponibles y únete a una sala."
          actionLabel="Explorar salas"
          iconName="sports-esports"
          variant="subtle"
          onPress={
            onOpenAvailableGames
          }
        />
      </View>
    </ScrollView>
  );
}
