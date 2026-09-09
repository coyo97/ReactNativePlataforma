import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
} from "react-native";

import type {
  Publication,
} from "../../../../../types/publication";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppButton,
  AppInput,
} from "../../../../shared/atoms";

import {
  AppModal,
  InfoCallout,
} from "../../../../shared/molecules";

type ReportPublicationModalProps = {
  visible: boolean;

  publication?:
    Publication | null;

  submitting?: boolean;

  onClose: () => void;

  onSubmit: (
    reason: string
  ) => Promise<void>;
};

export default function ReportPublicationModal({
  visible,

  publication,

  submitting = false,

  onClose,
  onSubmit,
}: ReportPublicationModalProps) {
  const { theme } =
    useAppTheme();

  const [
    reason,
    setReason,
  ] = useState("");

  const [
    submitted,
    setSubmitted,
  ] = useState(false);

  useEffect(() => {
    if (!visible) {
      setReason("");
      setSubmitted(false);
    }
  }, [visible]);

  const error =
    submitted &&
    !reason.trim()
      ? "Debes indicar la razón del reporte."
      : undefined;

  const send = async () => {
    setSubmitted(true);

    const normalized =
      reason.trim();

    if (
      !normalized ||
      submitting
    ) {
      return;
    }

    try {
      await onSubmit(
        normalized
      );

      setReason("");
      setSubmitted(false);
    } catch {
      /*
       * La pantalla principal informa
       * el error de la mutación.
       */
    }
  };

  return (
    <AppModal
      visible={visible}
      title="Reportar publicación"
      description={
        publication?.title
          ? `Publicación: ${publication.title}`
          : "Indica por qué esta publicación debe ser revisada."
      }
      onClose={() => {
        if (!submitting) {
          onClose();
        }
      }}
    >
      <View
        style={{
          gap:
            theme.spacing
              .sectionGap,
        }}
      >
        <InfoCallout
          variant="warning"
          message="Los reportes serán revisados por moderación. Describe el problema de forma clara."
          iconName="flag-outlined"
        />

        <AppInput
          label="Razón del reporte"
          value={reason}
          onChangeText={
            setReason
          }
          placeholder="Explica qué contenido consideras inapropiado..."
          error={error}
          disabled={submitting}
          multiline
          numberOfLines={5}
          inputStyle={{
            minHeight: 130,
          }}
        />

        <View
          style={{
            flexDirection: "row",

            gap:
              theme.spacing.sm,
          }}
        >
          <AppButton
            label="Cancelar"
            variant="ghost"
            appearance="outline"
            disabled={submitting}
            onPress={
              onClose
            }
            style={{
              flex: 1,
            }}
          />

          <AppButton
            label="Enviar reporte"
            variant="danger"
            loading={submitting}
            disabled={
              !reason.trim()
            }
            onPress={() => {
              void send();
            }}
            style={{
              flex: 1,
            }}
          />
        </View>
      </View>
    </AppModal>
  );
}
