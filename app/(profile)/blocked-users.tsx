import React from "react";

import FriendsScreen from "../../src/ui/features/friends/screens/FriendsScreen";

export default function BlockedUsersRoute() {
  return (
    <FriendsScreen
      initialTab="blocked"
      showInternalTabs={false}
    />
  );
}
