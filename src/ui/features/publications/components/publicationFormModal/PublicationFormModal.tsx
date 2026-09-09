import React, {
  memo,
  useState,
} from "react";
import {
  ScrollView,
} from "react-native";
import type {
  Publication,
  PublicationCareer,
} from "../../../../../types/publication";

import {
  AppModal,
} from "../../../../shared/molecules";

import PublicationForm, {
  type PublicationFormMode,
} from "../publicationForm/PublicationForm";

type PublicationFormModalProps = {
  visible: boolean;

  mode?:
    PublicationFormMode;

  publication?: Publication;

  careers:
    PublicationCareer[];

  onClose: () => void;

  onSubmit: (
    formData: FormData,
    onProgress: (
      percentage: number
    ) => void
  ) => Promise<Publication>;

  onCreated?: (
    publication: Publication
  ) => void;

  onUpdated?: (
    publication: Publication
  ) => void;
};

function PublicationFormModal({
  visible,

  mode = "create",

  publication,

  careers,

  onClose,
  onSubmit,

  onCreated,
  onUpdated,
}: PublicationFormModalProps) {
  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const handleSuccess = (
    savedPublication:
      Publication
  ) => {
    if (mode === "edit") {
      onUpdated?.(
        savedPublication
      );
    } else {
      onCreated?.(
        savedPublication
      );
    }

    onClose();
  };

  return (
    <AppModal
      visible={visible}
      title={
        mode === "edit"
          ? "Editar publicación"
          : "Nueva publicación"
      }
      description={
        mode === "edit"
          ? "Modifica la información de tu publicación."
          : "Comparte apuntes, documentos y materiales con otros estudiantes."
      }
      dismissible={
        !submitting
      }
      closeOnBackdrop={
        !submitting
      }
      onClose={() => {
        if (!submitting) {
          onClose();
        }
      }}
    >
		<ScrollView
  keyboardShouldPersistTaps="handled"
  showsVerticalScrollIndicator={false}
  contentContainerStyle={{
    paddingBottom: 24,
  }}
>
  <PublicationForm
    key={
      mode === "edit"
        ? publication?._id ||
          "edit"
        : "create"
    }
    mode={mode}
    publication={
      publication
    }
    careers={
      careers
    }
    showCancel
    onCancel={
      onClose
    }
    onSubmit={
      onSubmit
    }
    onSuccess={
      handleSuccess
    }
    onSubmittingChange={
      setSubmitting
    }
  />
</ScrollView>
    </AppModal>
  );
}

export default memo(
  PublicationFormModal
);
