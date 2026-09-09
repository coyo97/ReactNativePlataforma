import React from "react";

import ProfileScreen from "../../src/ui/features/profile/screens/ProfileScreen";

export default function EditProfileRoute() {
  return (
    <ProfileScreen
      mode="own"
      initialSection="edit"
    />
  );
}
