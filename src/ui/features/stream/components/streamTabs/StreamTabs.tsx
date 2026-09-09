import React from "react";

import {
  Pressable,
  ScrollView,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  StreamSection,
} from "../../../../../types/stream";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppText,
} from "../../../../shared/atoms";

type StreamTabsProps = {
  active:
    StreamSection;

  onChange: (
    section:
      StreamSection
  ) => void;
};

const OPTIONS: Array<{
  key: StreamSection;
  label: string;
  icon:
    React.ComponentProps<
      typeof MaterialIcons
    >["name"];
}> = [
  {
    key: "live",
    label: "En vivo",
    icon: "live-tv",
  },
  {
    key: "scheduled",
    label: "Programados",
    icon: "schedule",
  },
  {
    key: "ended",
    label: "Finalizados",
    icon: "history",
  },
  {
    key: "mine",
    label: "Mis streams",
    icon: "person",
  },
];

export default function StreamTabs({
  active,
  onChange,
}: StreamTabsProps) {
  const {
    theme,
  } = useAppTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={
        false
      }
      contentContainerStyle={{
        gap:
          theme.spacing.sm,
      }}
    >
      {OPTIONS.map(
        (option) => {
          const selected =
            active ===
            option.key;

          return (
            <Pressable
              key={
                option.key
              }
              accessibilityRole="tab"
              accessibilityState={{
                selected,
              }}
              onPress={() => {
                onChange(
                  option.key
                );
              }}
              style={({
                pressed,
              }) => ({
                minHeight: 42,

                flexDirection:
                  "row",

                alignItems:
                  "center",

                gap:
                  theme.spacing.xs,

                paddingHorizontal:
                  theme.spacing.md,

                borderRadius: 21,

                borderWidth: 1,

                borderColor:
                  selected
                    ? theme.colors
                        .brand
                        .primary
                    : theme.colors
                        .border
                        .default,

                backgroundColor:
                  selected
                    ? theme.colors
                        .brand
                        .primary
                    : theme.colors
                        .surface
                        .card,

                opacity:
                  pressed
                    ? 0.75
                    : 1,
              })}
            >
              <MaterialIcons
                name={
                  option.icon
                }
                size={18}
                color={
                  selected
                    ? theme.colors
                        .text
                        .inverse
                    : theme.colors
                        .icon
                        .primary
                }
              />

              <AppText
                variant="labelSm"
                style={{
                  color:
                    selected
                      ? theme.colors
                          .text
                          .inverse
                      : theme.colors
                          .text
                          .primary,
                }}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        }
      )}
    </ScrollView>
  );
}
