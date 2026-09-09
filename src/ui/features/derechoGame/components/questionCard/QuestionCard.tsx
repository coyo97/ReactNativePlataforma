import React from "react";

import {
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  DerechoGameQuestion,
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

type QuestionCardProps = {
  question: DerechoGameQuestion;

  onEdit: () => void;
  onDeactivate: () => void;

  deactivating?: boolean;
  disabled?: boolean;
};

function getDifficultyLabel(
  difficulty?: string
): string {
  switch (difficulty) {
    case "easy":
      return "Fácil";

    case "hard":
      return "Difícil";

    case "medium":
    default:
      return "Media";
  }
}

function getDifficultyVariant(
  difficulty?: string
):
  | "success"
  | "warning"
  | "error" {
  switch (difficulty) {
    case "easy":
      return "success";

    case "hard":
      return "error";

    case "medium":
    default:
      return "warning";
  }
}

export default function QuestionCard({
  question,

  onEdit,
  onDeactivate,

  deactivating = false,
  disabled = false,
}: QuestionCardProps) {
  const { theme } =
    useAppTheme();

  const options =
    question.options ?? [];

  const actionsDisabled =
    disabled ||
    deactivating;

  return (
    <AppCard variant="elevated">
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",

          gap: theme.spacing.md,
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,

            alignItems: "center",
            justifyContent: "center",

            borderRadius:
              theme.radius.md,

            backgroundColor:
              theme.colors
                .feedback
                .infoSurface,
          }}
        >
          <MaterialIcons
            name="quiz"
            size={24}
            color={
              theme.colors
                .feedback
                .info
            }
          />
        </View>

        <View
          style={{
            flex: 1,
            gap: theme.spacing.sm,
          }}
        >
          <AppText variant="labelLg">
            {question.question}
          </AppText>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",

              gap: theme.spacing.xs,
            }}
          >
            <AppBadge
              label={
                question.category ||
                "general"
              }
              variant="info"
            />

            <AppBadge
              label={getDifficultyLabel(
                question.difficulty
              )}
              variant={getDifficultyVariant(
                question.difficulty
              )}
            />

            <AppBadge
              label={`${
                question.points || 10
              } puntos`}
              variant="accent"
            />
          </View>
        </View>
      </View>

      {options.length > 0 ? (
        <View
          style={{
            marginTop:
              theme.spacing.md,

            gap:
              theme.spacing.sm,
          }}
        >
          <AppText variant="labelSm">
            Opciones
          </AppText>

          {options.map(
            (
              option,
              index
            ) => (
              <View
                key={`${question._id}-${index}`}
                style={{
                  flexDirection:
                    "row",

                  alignItems:
                    "flex-start",

                  gap:
                    theme.spacing.sm,

                  padding:
                    theme.spacing.md,

                  borderWidth: 1,

                  borderColor:
                    theme.colors
                      .border
                      .default,

                  borderRadius:
                    theme.radius.md,

                  backgroundColor:
                    theme.colors
                      .surface
                      .subtle,
                }}
              >
                <View
                  style={{
                    width: 26,
                    height: 26,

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
                  <AppText
                    variant="labelXs"
                    color="accent"
                  >
                    {index + 1}
                  </AppText>
                </View>

                <AppText
                  variant="bodySm"
                  style={{
                    flex: 1,
                  }}
                >
                  {option}
                </AppText>
              </View>
            )
          )}
        </View>
      ) : (
        <View
          style={{
            marginTop:
              theme.spacing.md,

            padding:
              theme.spacing.md,

            borderRadius:
              theme.radius.md,

            backgroundColor:
              theme.colors
                .feedback
                .warningSurface,
          }}
        >
          <AppText
            variant="bodySm"
            color="warning"
          >
            Esta pregunta todavía no tiene
            opciones configuradas.
          </AppText>
        </View>
      )}

      <View
        style={{
          flexDirection: "row",

          gap: theme.spacing.sm,

          marginTop:
            theme.spacing.md,
        }}
      >
        <AppButton
          label="Editar"
          variant="ghost"
          appearance="outline"
          disabled={actionsDisabled}
          onPress={onEdit}
          style={{
            flex: 1,
          }}
        />

        <AppButton
          label="Desactivar"
          variant="danger"
          appearance="outline"
          loading={deactivating}
          disabled={disabled}
          onPress={onDeactivate}
          style={{
            flex: 1,
          }}
        />
      </View>
    </AppCard>
  );
}
