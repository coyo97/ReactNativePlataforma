import React from "react";

import {
  View,
} from "react-native";

import type {
  LearningPlan,
} from "../../../../../types/learning";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppText,
} from "../../../../shared/atoms";

type PlanCardProps = {
  plan: LearningPlan;

  onOpen: () => void;
  onDelete: () => void;

  deleting?: boolean;
};

export default function PlanCard({
  plan,

  onOpen,
  onDelete,

  deleting = false,
}: PlanCardProps) {
  const { theme } = useAppTheme();

  return (
    <AppCard variant="elevated">
      <View
        style={{
          gap: theme.spacing.xs,
        }}
      >
        <AppText variant="labelLg">
          {plan.career}
        </AppText>

        <AppText
          variant="bodySm"
          color="secondary"
        >
          {plan.label}
        </AppText>

        {plan.year ? (
          <AppText
            variant="captionMd"
            color="muted"
          >
            Gestión: {plan.year}
          </AppText>
        ) : null}
      </View>

      <View
        style={{
          flexDirection: "row",

          gap: theme.spacing.sm,

          marginTop:
            theme.spacing.md,
        }}
      >
        <AppButton
          label="Abrir"
          appearance="outline"
          disabled={deleting}
          onPress={onOpen}
          style={{
            flex: 1,
          }}
        />

        <AppButton
          label="Eliminar"
          variant="danger"
          appearance="outline"
          loading={deleting}
          onPress={onDelete}
          style={{
            flex: 1,
          }}
        />
      </View>
    </AppCard>
  );
}
