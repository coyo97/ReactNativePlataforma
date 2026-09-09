import React from "react";

import {
  View,
} from "react-native";

import type {
  LearningTopic,
} from "../../../../../types/learning";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppText,
} from "../../../../shared/atoms";

type TopicCardProps = {
  topic: LearningTopic;

  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;

  onOpenGame?: () => void;

  deleting?: boolean;
  disabled?: boolean;
};

export default function TopicCard({
  topic,

  onOpen,
  onEdit,
  onDelete,

  onOpenGame,

  deleting = false,
  disabled = false,
}: TopicCardProps) {
  const { theme } = useAppTheme();

  const actionsDisabled =
    disabled ||
    deleting;

  return (
    <AppCard variant="elevated">
      <View
        style={{
          gap: theme.spacing.xs,
        }}
      >
        <AppText variant="labelLg">
          {topic.title}
        </AppText>

        <AppText
          variant="bodySm"
          color="secondary"
        >
          Apuntes, documentos, cuestionarios
          y actividades de este tema.
        </AppText>
      </View>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",

          gap: theme.spacing.sm,

          marginTop:
            theme.spacing.md,
        }}
      >
        <AppButton
          label="Abrir"
          appearance="outline"
          disabled={actionsDisabled}
          onPress={onOpen}
          style={{
            flexGrow: 1,
            flexBasis:
              onOpenGame
                ? "46%"
                : "30%",
          }}
        />

        {onOpenGame ? (
          <AppButton
            label="Juego"
            variant="secondary"
            disabled={actionsDisabled}
            onPress={onOpenGame}
            style={{
              flexGrow: 1,
              flexBasis: "46%",
            }}
          />
        ) : null}

        <AppButton
          label="Editar"
          variant="ghost"
          appearance="outline"
          disabled={actionsDisabled}
          onPress={onEdit}
          style={{
            flexGrow: 1,
            flexBasis:
              onOpenGame
                ? "46%"
                : "30%",
          }}
        />

        <AppButton
          label="Eliminar"
          variant="danger"
          appearance="outline"
          loading={deleting}
          disabled={disabled}
          onPress={onDelete}
          style={{
            flexGrow: 1,
            flexBasis:
              onOpenGame
                ? "46%"
                : "30%",
          }}
        />
      </View>
    </AppCard>
  );
}
