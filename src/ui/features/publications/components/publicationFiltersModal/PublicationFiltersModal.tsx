import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  View,
} from "react-native";

import type {
  PublicationCareer,
  PublicationFeedFilter,
} from "../../../../../types/publication";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppText,
} from "../../../../shared/atoms";

import {
  AppModal,
  OptionCardGroup,
  SelectField,
} from "../../../../shared/molecules";

type PublicationFiltersModalProps = {
  visible: boolean;

  careers:
    PublicationCareer[];

  filter:
    PublicationFeedFilter;

  careerId: string;

  onClose: () => void;

  onApply: (
    filter:
      PublicationFeedFilter,

    careerId: string
  ) => void;
};

export default function PublicationFiltersModal({
  visible,

  careers,

  filter,
  careerId,

  onClose,
  onApply,
}: PublicationFiltersModalProps) {
  const { theme } =
    useAppTheme();

  const [
    selectedFilter,
    setSelectedFilter,
  ] =
    useState<PublicationFeedFilter>(
      filter
    );

  const [
    selectedCareer,
    setSelectedCareer,
  ] = useState(
    careerId
  );

  useEffect(() => {
    if (!visible) {
      return;
    }

    setSelectedFilter(
      filter
    );

    setSelectedCareer(
      careerId
    );
  }, [
    visible,
    filter,
    careerId,
  ]);

  const careerOptions =
    useMemo(
      () =>
        careers.map(
          (career) => ({
            value:
              career._id,

            label:
              career.name,
          })
        ),

      [careers]
    );

  const apply = () => {
    if (
      selectedCareer
    ) {
      onApply(
        "career",
        selectedCareer
      );

      onClose();

      return;
    }

    onApply(
      selectedFilter ===
        "career"
        ? "mostRecent"
        : selectedFilter,

      ""
    );

    onClose();
  };

  const reset = () => {
    setSelectedFilter(
      "mostRecent"
    );

    setSelectedCareer(
      ""
    );
  };

  return (
    <AppModal
      visible={visible}
      title="Filtrar publicaciones"
      description="Selecciona el orden o limita el feed a una carrera."
      onClose={onClose}
    >
      <View
        style={{
          gap:
            theme.spacing
              .sectionGap,
        }}
      >
        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <AppText variant="labelLg">
            Ordenar
          </AppText>

          <OptionCardGroup
            value={
              selectedFilter ===
              "career"
                ? "mostRecent"
                : selectedFilter
            }
            onChange={(
              value
            ) => {
              setSelectedFilter(
                value
              );

              setSelectedCareer(
                ""
              );
            }}
            options={[
              {
                value:
                  "mostRecent",
                label:
                  "Más recientes",
                description:
                  "Primero las publicaciones nuevas.",
                iconName:
                  "schedule",
              },
              {
                value:
                  "mostLiked",
                label:
                  "Más gustadas",
                description:
                  "Ordena por cantidad de me gusta.",
                iconName:
                  "favorite-border",
              },
              {
                value:
                  "mostCommented",
                label:
                  "Más comentadas",
                description:
                  "Ordena por actividad en comentarios.",
                iconName:
                  "chat-bubble-outline",
              },
            ]}
          />
        </View>

        <SelectField
          label="Carrera"
          value={
            selectedCareer
          }
          options={
            careerOptions
          }
          onChange={(
            value
          ) => {
            setSelectedCareer(
              value
            );

            if (value) {
              setSelectedFilter(
                "career"
              );
            }
          }}
          placeholder="Todas las carreras"
          emptyLabel="Todas las carreras"
          optional
          hint="Al seleccionar una carrera, el feed mostrará únicamente sus publicaciones."
        />

        <View
          style={{
            flexDirection: "row",

            gap:
              theme.spacing.sm,
          }}
        >
          <AppButton
            label="Restablecer"
            variant="ghost"
            appearance="outline"
            onPress={reset}
            style={{
              flex: 1,
            }}
          />

          <AppButton
            label="Aplicar"
            onPress={apply}
            style={{
              flex: 1,
            }}
          />
        </View>
      </View>
    </AppModal>
  );
}
