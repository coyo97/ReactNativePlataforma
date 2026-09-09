import React from "react";

import {
  FlatList,
  View,
} from "react-native";

import type {
  LearningPlan,
} from "../../../../../types/learning";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppText,
  Loader,
} from "../../../../shared/atoms";

import {
  ActionCard,
  EmptyState,
  ErrorState,
} from "../../../../shared/molecules";

import PlanCard from "../planCard/PlanCard";

import PlanForm, {
  type PlanFormValues,
} from "../planForm/PlanForm";

type CareersSectionProps = {
  plans: LearningPlan[];

  isLoading: boolean;
  isError: boolean;
  error: unknown;
  isRefetching: boolean;

  creating: boolean;

  deletingPlanId?: string;

  onRefresh: () => void;

  onCreate: (
    values: PlanFormValues
  ) => Promise<void>;

  onOpenPlan: (
    plan: LearningPlan
  ) => void;

  onDeletePlan: (
    plan: LearningPlan
  ) => void;

  onOpenGames: () => void;

  onOpenWithoutPlan: () => void;
};

export default function CareersSection({
  plans,

  isLoading,
  isError,
  error,
  isRefetching,

  creating,
  deletingPlanId,

  onRefresh,
  onCreate,
  onOpenPlan,
  onDeletePlan,
  onOpenGames,
  onOpenWithoutPlan,
}: CareersSectionProps) {
  const { theme } =
    useAppTheme();

  const renderEmptyContent = () => {
    if (isLoading) {
      return (
        <Loader label="Cargando carreras..." />
      );
    }

    if (isError) {
      return (
        <ErrorState
          title="No se pudieron cargar tus carreras"
          message={
            (error as any)?.message ||
            "No fue posible obtener tus carreras."
          }
          onRetry={onRefresh}
        />
      );
    }

    return (
      <EmptyState
        title="Aún no tienes carreras"
        description="Crea una carrera para organizar tus materias, temas y preguntas. También puedes entrar directamente a una sala pública."
        iconName="school"
        actionLabel="Explorar salas públicas"
        onAction={onOpenGames}
      />
    );
  };

  const renderFooter = () => (
    <View
      style={{
        marginTop:
          theme.spacing.sectionGap,

        gap:
          theme.spacing.sectionGap,
      }}
    >
      {/*
        TEMPORAL:
        Conservamos el formulario actual
        para no romper la creación.

        En la siguiente fase se moverá
        a una pantalla "Nueva carrera".
      */}
      <PlanForm
        submitting={creating}
        onSubmit={async (
          values
        ) => {
          await onCreate(
            values
          );
        }}
      />

      {/*
        TEMPORAL:
        Conservamos materias sin plan
        para no eliminar funcionalidad
        durante esta primera fase.

        Después podremos retirarlo.
      */}
      <ActionCard
        title="Materias sin plan"
        description="Accede a las materias que todavía no pertenecen a una carrera."
        actionLabel="Abrir materias"
        iconName="menu-book"
        variant="subtle"
        disabled={creating}
        onPress={
          onOpenWithoutPlan
        }
      />
    </View>
  );

  return (
    <FlatList
      data={plans}
      keyExtractor={(
        item
      ) => item._id}

      style={{
        flex: 1,
      }}

      contentContainerStyle={{
        flexGrow: 1,

        paddingHorizontal:
          theme.spacing
            .screenPaddingHorizontal,

        paddingTop:
          theme.spacing.md,

        paddingBottom:
          theme.spacing.x4l,
      }}

      keyboardShouldPersistTaps="handled"

      ListHeaderComponent={
        <View
          style={{
            marginBottom:
              theme.spacing.sectionGap,
          }}
        >
          <AppText variant="labelLg">
            Mis carreras
          </AppText>
        </View>
      }

      ListEmptyComponent={
        renderEmptyContent
      }

      ListFooterComponent={
        renderFooter
      }

      ItemSeparatorComponent={() => (
        <View
          style={{
            height:
              theme.spacing.itemGap,
          }}
        />
      )}

      refreshing={
        isRefetching &&
        !isLoading
      }

      onRefresh={
        onRefresh
      }

      renderItem={({
        item,
      }) => {
        const deleting =
          deletingPlanId ===
          item._id;

        return (
          <PlanCard
            plan={item}
            deleting={deleting}
            onOpen={() => {
              onOpenPlan(item);
            }}
            onDelete={() => {
              onDeletePlan(item);
            }}
          />
        );
      }}
    />
  );
}
