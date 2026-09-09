import React from "react";

import {
  AppModal,
} from "../../../../shared/molecules";

import ProfileInternalMenu from "./ProfileInternalMenu";

type ProfileInternalMenuModalProps = {
  visible: boolean;

  canEditProfile?: boolean;
  canReadUsers?: boolean;

  onClose: () => void;
};

export default function ProfileInternalMenuModal({
  visible,

  canEditProfile = false,
  canReadUsers = false,

  onClose,
}: ProfileInternalMenuModalProps) {
  return (
    <AppModal
      visible={visible}
      title="Estudiante / Perfil"
      description="Gestiona tu perfil y tus relaciones de amistad."
      onClose={onClose}
    >
      <ProfileInternalMenu
        canEditProfile={
          canEditProfile
        }
        canReadUsers={
          canReadUsers
        }
        onNavigate={
          onClose
        }
      />
    </AppModal>
  );
}
