import React from "react";

import {
  Alert,
  FlatList,
  View,
} from "react-native";

import {
  useRouter,
} from "expo-router";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createPlan,
  deletePlan,
  listPlans,
} from "../../../../async/services/learningService";

import type {
  LearningPlan,
} from "../../../../types/learning";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  ActionCard,
  EmptyState,
  ErrorState,
  ScreenHeader,
} from "../../../shared/molecules";

import PlanForm, {
  type PlanFormValues,
} from "../components/planForm/PlanForm";

import PlanCard from "../components/planCard/PlanCard";

export default function PlansScreen() {
  const router = useRouter();

  const queryClient =
    useQueryClient();

  const { theme } =
    useAppTheme();

  /* =====================================================
     CONSULTA DE PLANES
  ===================================================== */

  const {
    data: plans = [],

    isLoading,
    isError,
    error,

    isRefetching,
    refetch,
  } = useQuery({
    queryKey: [
      "learning-plans",
    ],

    queryFn: () =>
      listPlans(),
  });

  const reloadPlans = async () => {
    await queryClient.invalidateQueries({
      queryKey: [
        "learning-plans",
      ],
    });
  };

  /* =====================================================
     CREAR PLAN
  ===================================================== */

  const createMutation = useMutation({
    mutationFn: (
      values: PlanFormValues
    ) =>
      createPlan(values),

    onSuccess: async () => {
      await reloadPlans();
    },

    onError: (mutationError: any) => {
      Alert.alert(
        "No se pudo crear el plan",

        mutationError?.message ||
          "Revisa los datos ingresados."
      );
    },
  });

  /* =====================================================
     ELIMINAR PLAN
  ===================================================== */

  const deleteMutation = useMutation({
    mutationFn: (
      planId: string
    ) =>
      deletePlan(planId),

    onSuccess: async () => {
      await reloadPlans();
    },

    onError: (mutationError: any) => {
      Alert.alert(
        "No se pudo eliminar",

        mutationError?.message ||
          "No se pudo eliminar el plan."
      );
    },
  });

  /* =====================================================
     NAVEGACIÓN
  ===================================================== */

  const openPlan = (
    plan: LearningPlan
  ) => {
    router.push({
      pathname:
        "/(learning)/subjects",

      params: {
        planId:
          plan._id,

        career:
          plan.career,

        planLabel:
          plan.label,
      },
    });
  };

  const openWithoutPlan = () => {
    router.push({
      pathname:
        "/(learning)/subjects",

      params: {
        withoutPlan: "true",
      },
    });
  };

  const openAvailableGames = () => {
    router.push({
      pathname:
        "/(derecho-game)/rooms" as any,

      params: {
        scope: "available",
        global: "true",
      },
    });
  };

  /* =====================================================
     CONFIRMACIÓN DE ELIMINACIÓN
  ===================================================== */

  const askDelete = (
    plan: LearningPlan
  ) => {
    Alert.alert(
      "Eliminar plan",

      `¿Seguro que quieres eliminar "${plan.career} - ${plan.label}"?`,

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Eliminar",
          style: "destructive",

          onPress: () =>
            deleteMutation.mutate(
              plan._id
            ),
        },
      ]
    );
  };

  /* =====================================================
     ENCABEZADO DE LA LISTA
  ===================================================== */

  const renderHeader = () => (
    <View
      style={{
        gap:
          theme.spacing.sectionGap,

        marginBottom:
          theme.spacing.sectionGap,
      }}
    >
      <ScreenHeader
        title="Carreras / Planes"
        description="Organiza tus materias por carrera, año o semestre. También puedes estudiar utilizando materias sin plan."
      />

      <ActionCard
        title="Juegos disponibles"
        description="Busca salas públicas de distintas materias y únete a una partida, aunque todavía no tengas planes creados."
        actionLabel="Ver salas disponibles"
        iconName="sports-esports"
        variant="primary"
        onPress={
          openAvailableGames
        }
      />

      <PlanForm
        submitting={
          createMutation.isPending
        }
        onSubmit={async (
          values
        ) => {
          await createMutation.mutateAsync(
            values
          );
        }}
      />

      <ActionCard
        title="Materias sin plan"
        description="Crea y administra materias que no pertenezcan todavía a una carrera, año o semestre."
        actionLabel="Abrir materias"
        iconName="menu-book"
        variant="subtle"
        disabled={
          createMutation.isPending
        }
        onPress={
          openWithoutPlan
        }
      />

      <AppText variant="labelLg">
        Mis planes
      </AppText>
    </View>
  );

  /* =====================================================
     ESTADO VACÍO / CARGA / ERROR
  ===================================================== */

  const renderEmptyContent = () => {
    if (isLoading) {
      return (
        <Loader label="Cargando planes..." />
      );
    }

    if (isError) {
      return (
        <ErrorState
          title="No se pudieron cargar los planes"
          message={
            (error as any)?.message ||
            "No fue posible obtener tus planes."
          }
          onRetry={() => {
            refetch();
          }}
        />
      );
    }

    return (
      <EmptyState
        title="Todavía no tienes planes"
        description="Puedes crear tu primer plan o ingresar directamente a las salas públicas disponibles."
        iconName="school"
        actionLabel="Ver juegos disponibles"
        onAction={
          openAvailableGames
        }
      />
    );
  };

  /* =====================================================
     INTERFAZ
  ===================================================== */

  return (
    <FlatList
      data={plans}

      keyExtractor={(
        item
      ) => item._id}

      style={{
        flex: 1,

        backgroundColor:
          theme.colors.surface.screen,
      }}

      contentContainerStyle={{
        flexGrow: 1,

        paddingHorizontal:
          theme.spacing
            .screenPaddingHorizontal,

        paddingTop:
          theme.spacing
            .screenPaddingVertical,

        paddingBottom:
          theme.spacing.x4l,
      }}

      keyboardShouldPersistTaps="handled"

      ListHeaderComponent={
        renderHeader
      }

      ListEmptyComponent={
        renderEmptyContent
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

      onRefresh={() => {
        refetch();
      }}

      renderItem={({ item }) => {
        const deletingThisPlan =
          deleteMutation.isPending &&
          deleteMutation.variables ===
            item._id;

        return (
          <PlanCard
            plan={item}

            deleting={
              deletingThisPlan
            }

            onOpen={() =>
              openPlan(item)
            }

            onDelete={() =>
              askDelete(item)
            }
          />
        );
      }}
    />
  );
}
