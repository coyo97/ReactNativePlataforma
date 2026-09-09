import React from "react";

import {
  Pressable,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../atoms";

type TagListProps = {
  tags: string[];

  onTagPress?: (
    tag: string
  ) => void;

  disabled?: boolean;

  style?:
    StyleProp<ViewStyle>;
};

export default function TagList({
  tags,

  onTagPress,

  disabled = false,

  style,
}: TagListProps) {
  const { theme } =
    useAppTheme();

  const normalizedTags =
    Array.from(
      new Set(
        tags
          .map((tag) =>
            tag.trim()
          )
          .filter(Boolean)
      )
    );

  if (!normalizedTags.length) {
    return null;
  }

  return (
    <View
      style={[
        {
          flexDirection: "row",
          flexWrap: "wrap",

          gap:
            theme.spacing.xs,
        },

        style,
      ]}
    >
      {normalizedTags.map(
        (tag) => (
          <Pressable
            key={tag}
            accessibilityRole="button"
            accessibilityLabel={`Filtrar por ${tag}`}
            disabled={
              disabled ||
              !onTagPress
            }
            onPress={() =>
              onTagPress?.(tag)
            }
            style={({
              pressed,
            }) => ({
              paddingHorizontal:
                theme.spacing.sm,

              paddingVertical:
                theme.spacing.xs,

              borderRadius:
                theme.radius
                  .infinity,

              backgroundColor:
                theme.colors
                  .feedback
                  .infoSurface,

              opacity:
                pressed
                  ? 0.7
                  : 1,
            })}
          >
            <AppText
              variant="labelXs"
              color="accent"
            >
              #{tag}
            </AppText>
          </Pressable>
        )
      )}
    </View>
  );
}
