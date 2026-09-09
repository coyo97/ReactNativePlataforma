import React from "react";

import FriendsScreen from "../../src/ui/features/friends/screens/FriendsScreen";

export default function FriendsListRoute() {
  return (
    <FriendsScreen
      initialTab="friends"
      showInternalTabs={false}
    />
  );
}
