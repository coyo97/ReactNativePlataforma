import React from "react";

import {
  View,
} from "react-native";

import type {
  LearningSubject,
} from "../../../../../types/learning";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppText,
} from "../../../../shared/atoms";

type SubjectCardProps = {
  subject: LearningSubject;

  onOpenTopics: () => void;
  onOpenGame: () => void;
  onEdit: () => void;
  onDelete: () => void;

  deleting?: boolean;
  disabled?: boolean;
};

export default function SubjectCard({
  subject,

  onOpenTopics,
  onOpenGame,
  onEdit,
  onDelete,

  deleting = false,
  disabled = false,
}: SubjectCardProps) {
  const { theme } = useAppTheme();

  const metadata = [
    subject.career,
    subject.jurisdiction ||
      "General",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <AppCard variant="elevated">
      <View
        style={{
          gap: theme.spacing.xs,
        }}
      >
        <AppText variant="labelLg">
          {subject.title}
        </AppText>

        <AppText
          variant="bodySm"
          color="secondary"
        >
          {metadata}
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
          label="Abrir temas"
          appearance="outline"
          disabled={
            disabled ||
            deleting
          }
          onPress={onOpenTopics}
          style={{
            flexGrow: 1,
            flexBasis: "46%",
          }}
        />

        <AppButton
          label="Juego"
          variant="secondary"
          disabled={
            disabled ||
            deleting
          }
          onPress={onOpenGame}
          style={{
            flexGrow: 1,
            flexBasis: "46%",
          }}
        />

        <AppButton
          label="Editar"
          variant="ghost"
          appearance="outline"
          disabled={
            disabled ||
            deleting
          }
          onPress={onEdit}
          style={{
            flexGrow: 1,
            flexBasis: "46%",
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
            flexBasis: "46%",
          }}
        />
      </View>
    </AppCard>
  );
}
