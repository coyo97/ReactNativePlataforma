import React from "react";

import {
  Stack,
} from "expo-router";

export default function ProfileLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="view"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="edit"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="requests"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="friends"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="search-users"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="blocked-users"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
