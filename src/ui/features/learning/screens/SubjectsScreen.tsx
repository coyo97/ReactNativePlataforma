import React, {
  useMemo,
  useState,
} from "react";

import {
  Alert,
  FlatList,
  View,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createSubject,
  deleteSubject,
  listSubjects,
  updateSubject,
} from "../../../../async/services/learningService";

import type {
  LearningSubject,
} from "../../../../types/learning";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  AppModal,
  EmptyState,
  ErrorState,
  ScreenHeader,
} from "../../../shared/molecules";

import SubjectForm, {
  type SubjectFormValues,
} from "../components/subjectForm/SubjectForm";

import SubjectCard from "../components/subjectCard/SubjectCard";

export default function SubjectsScreen() {
  const router = useRouter();

  const params =
    useLocalSearchParams();

  const queryClient =
    useQueryClient();

  const { theme } =
    useAppTheme();

  /* =====================================================
     PARÁMETROS
  ===================================================== */

  const planId =
    typeof params.planId === "string"
      ? params.planId
      : undefined;

  const careerParam =
    typeof params.career === "string"
      ? params.career
      : undefined;

  const planLabel =
    typeof params.planLabel ===
    "string"
      ? params.planLabel
      : undefined;

  const withoutPlan =
    params.withoutPlan === "true";

  const isInsidePlan =
    Boolean(planId);

  /* =====================================================
     TÍTULO Y DESCRIPCIÓN
  ===================================================== */

  const screenTitle = useMemo(() => {
    if (isInsidePlan) {
      return `${
        careerParam || "Carrera"
      } · ${
        planLabel || "Plan"
      }`;
    }

    if (withoutPlan) {
      return "Materias sin plan";
    }

    return "Materias";
  }, [
    isInsidePlan,
    careerParam,
    planLabel,
    withoutPlan,
  ]);

  const screenDescription =
    useMemo(() => {
      if (isInsidePlan) {
        return "Crea materias dentro de este plan y organiza sus temas, apuntes y juegos.";
      }

      if (withoutPlan) {
        return "Estas materias no pertenecen todavía a ningún año o semestre.";
      }

      return "Organiza tus materias, temas, materiales y actividades de estudio.";
    }, [
      isInsidePlan,
      withoutPlan,
    ]);

  /* =====================================================
     ESTADO DE EDICIÓN
  ===================================================== */

  const [
    editingSubject,
    setEditingSubject,
  ] =
    useState<LearningSubject | null>(
      null
    );

  /* =====================================================
     CONSULTA
  ===================================================== */

  const queryKey = [
    "learning-subjects",
    {
      planId:
        planId ?? null,

      career:
        careerParam ?? null,

      withoutPlan,
    },
  ] as const;

  const {
    data: subjects = [],

    isLoading,
    isError,
    error,

    isRefetching,
    refetch,
  } = useQuery({
    queryKey,

    queryFn: () =>
      listSubjects({
        planId,

        career: isInsidePlan
          ? undefined
          : careerParam,

        withoutPlan,
      }),
  });

  const reloadSubjects =
    async () => {
      await queryClient.invalidateQueries({
        queryKey,
      });
    };

  /* =====================================================
     CREAR MATERIA
  ===================================================== */

  const createMutation =
    useMutation({
      mutationFn: (
        values: SubjectFormValues
      ) =>
        createSubject({
          title:
            values.title,

          /*
           * Si estamos dentro de un plan,
           * el backend obtiene la carrera
           * desde ese plan.
           */
          planId,

          /*
           * Fuera de un plan se permite
           * una carrera o área libre.
           */
          career: planId
            ? undefined
            : values.career ||
              careerParam ||
              undefined,

          jurisdiction:
            values.jurisdiction ||
            "General",
        }),

      onSuccess: async () => {
        await reloadSubjects();
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo crear la materia",

          mutationError?.message ||
            "Revisa los datos ingresados."
        );
      },
    });

  /* =====================================================
     ACTUALIZAR MATERIA
  ===================================================== */

  const updateMutation =
    useMutation({
      mutationFn: ({
        id,
        values,
      }: {
        id: string;
        values: SubjectFormValues;
      }) =>
        updateSubject(id, {
          title:
            values.title,

          /*
           * Dentro de un plan no se
           * modifica la carrera.
           */
          career: isInsidePlan
            ? undefined
            : values.career ||
              undefined,

          jurisdiction:
            values.jurisdiction ||
            undefined,
        }),

      onSuccess: async () => {
        setEditingSubject(null);

        await reloadSubjects();
      },

      onError: (
        mutationError: any
      ) => {
        Alert.alert(
          "No se pudo actualizar",

          mutationError?.message ||
            "No se pudo actualizar la materia."
        );
      },
    });

  /* =====================================================
     ELIMINAR MATERIA
  ===================================================== */

  const deleteMutation =
    useMutation({
      mutationFn: ({
        id,
        cascade,
      }: {
        id: string;
        cascade?: boolean;
      }) =>
        deleteSubject(
          id,
          cascade
        ),

      onSuccess: async () => {
        await reloadSubjects();
      },
    });

  /* =====================================================
     NAVEGACIÓN
  ===================================================== */

  const openTopics = (
    subject: LearningSubject
  ) => {
    router.push({
      pathname:
        "/(learning)/topics",

      params: {
        subjectId:
          subject._id,

        title:
          subject.title,
      },
    });
  };

  const openDerechoGame = (
    subject: LearningSubject
  ) => {
    router.push({
      pathname:
        "/(derecho-game)/home" as any,

      params: {
        subjectId:
          subject._id,

        subjectTitle:
          subject.title,
      },
    });
  };

  /* =====================================================
     EDICIÓN
  ===================================================== */

  const openEdit = (
    subject: LearningSubject
  ) => {
    setEditingSubject(
      subject
    );
  };

  const closeEdit = () => {
    if (
      updateMutation.isPending
    ) {
      return;
    }

    setEditingSubject(null);
  };

  /* =====================================================
     ELIMINACIÓN CON CASCADA
  ===================================================== */

  const deleteWithCascade =
    async (
      subject: LearningSubject
    ) => {
      try {
        await deleteMutation.mutateAsync({
          id: subject._id,
          cascade: true,
        });
      } catch (
        cascadeError: any
      ) {
        Alert.alert(
          "No se pudo eliminar",

          cascadeError?.message ||
            "No se pudo eliminar la materia y sus dependencias."
        );
      }
    };

  const executeDelete =
    async (
      subject: LearningSubject
    ) => {
      try {
        await deleteMutation.mutateAsync({
          id: subject._id,
          cascade: false,
        });
      } catch (
        deletionError: any
      ) {
        if (
          deletionError?.status ===
          409
        ) {
          Alert.alert(
            "La materia tiene contenido",

            deletionError?.message ||
              "Esta materia contiene temas o documentos. Puedes eliminar también todas sus dependencias.",

            [
              {
                text: "Cancelar",
                style: "cancel",
              },

              {
                text: "Eliminar todo",
                style: "destructive",

                onPress: () => {
                  void deleteWithCascade(
                    subject
                  );
                },
              },
            ]
          );

          return;
        }

        Alert.alert(
          "No se pudo eliminar",

          deletionError?.message ||
            "No se pudo eliminar la materia."
        );
      }
    };

  const askDelete = (
    subject: LearningSubject
  ) => {
    Alert.alert(
      "Eliminar materia",

      `¿Seguro que quieres eliminar "${subject.title}"?`,

      [
        {
          text: "Cancelar",
          style: "cancel",
        },

        {
          text: "Eliminar",
          style: "destructive",

          onPress: () => {
            void executeDelete(
              subject
            );
          },
        },
      ]
    );
  };

  /* =====================================================
     ENCABEZADO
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
        title={screenTitle}
        description={
          screenDescription
        }
      />

      <SubjectForm
        isInsidePlan={
          isInsidePlan
        }
        initialValues={{
          career:
            careerParam || "",
        }}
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

      <AppText variant="labelLg">
        Materias
      </AppText>
    </View>
  );

  /* =====================================================
     ESTADOS DE LA LISTA
  ===================================================== */

  const renderEmptyContent = () => {
    if (isLoading) {
      return (
        <Loader label="Cargando materias..." />
      );
    }

    if (isError) {
      return (
        <ErrorState
          title="No se pudieron cargar las materias"
          message={
            (error as any)?.message ||
            "No fue posible obtener las materias."
          }
          onRetry={() => {
            void refetch();
          }}
        />
      );
    }

    return (
      <EmptyState
        title="Todavía no hay materias"
        description={
          isInsidePlan
            ? "Crea la primera materia de este plan."
            : "Crea una materia para comenzar a organizar tus temas y apuntes."
        }
        iconName="menu-book"
      />
    );
  };

  /* =====================================================
     INTERFAZ
  ===================================================== */

  return (
    <>
      <FlatList
        data={subjects}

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
          void refetch();
        }}

        renderItem={({
          item,
        }) => {
          const deletingThisSubject =
            deleteMutation.isPending &&
            deleteMutation.variables
              ?.id === item._id;

          return (
            <SubjectCard
              subject={item}

              deleting={
                deletingThisSubject
              }

              disabled={
                updateMutation.isPending
              }

              onOpenTopics={() =>
                openTopics(item)
              }

              onOpenGame={() =>
                openDerechoGame(item)
              }

              onEdit={() =>
                openEdit(item)
              }

              onDelete={() =>
                askDelete(item)
              }
            />
          );
        }}
      />

      <AppModal
        visible={
          Boolean(editingSubject)
        }
        title="Editar materia"
        description="Actualiza la información de la materia."
        dismissible={
          !updateMutation.isPending
        }
        onClose={closeEdit}
      >
        {editingSubject ? (
          <SubjectForm
            key={
              editingSubject._id
            }
            isInsidePlan={
              isInsidePlan
            }
            initialValues={{
              title:
                editingSubject.title ||
                "",

              career:
                editingSubject.career ||
                "",

              jurisdiction:
                editingSubject
                  .jurisdiction ||
                "",
            }}
            submitting={
              updateMutation.isPending
            }
            submitLabel="Guardar cambios"
            submittingLabel="Guardando..."
            showContainer={false}
            showCancel
            resetAfterSubmit={false}
            onCancel={closeEdit}
            onSubmit={async (
              values
            ) => {
              await updateMutation.mutateAsync({
                id:
                  editingSubject._id,

                values,
              });
            }}
          />
        ) : null}
      </AppModal>
    </>
  );
}
