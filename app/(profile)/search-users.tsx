import React from "react";

import FriendsScreen from "../../src/ui/features/friends/screens/FriendsScreen";

export default function SearchUsersRoute() {
  return (
    <FriendsScreen
      initialTab="search"
      showInternalTabs={false}
    />
  );
}
