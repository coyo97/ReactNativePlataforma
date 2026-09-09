import React from "react";

import FriendsScreen from "../../src/ui/features/friends/screens/FriendsScreen";

export default function FriendRequestsRoute() {
  return (
    <FriendsScreen
      initialTab="requests"
      showInternalTabs={false}
    />
  );
}
