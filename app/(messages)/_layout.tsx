import React from "react";

import {
  Stack,
} from "expo-router";

export default function MessagesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="index"
      />

      <Stack.Screen
        name="[peerId]"
      />

      <Stack.Screen
        name="groups"
      />

      <Stack.Screen
        name="create-group"
      />

      <Stack.Screen
        name="group/[groupId]"
      />

      <Stack.Screen
        name="group-settings/[groupId]"
      />
    </Stack>
  );
}
