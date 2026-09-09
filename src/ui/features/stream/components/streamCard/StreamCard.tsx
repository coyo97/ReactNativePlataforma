import React from "react";

import {
  Image,
  Pressable,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  Stream,
} from "../../../../../types/stream";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppText,
} from "../../../../shared/atoms";

type StreamCardProps = {
  stream: Stream;

  liked?: boolean;
  liking?: boolean;

  onPress: () => void;
  onToggleLike?: () => void;
};

function getVisibilityLabel(
  stream: Stream
): string {
  if (
    stream.visibility ===
    "private"
  ) {
    return "Privado";
  }

  if (
    stream.visibility ===
    "career"
  ) {
    return "Carrera";
  }

  return "Universidad";
}

function getVisibilityIcon(
  stream: Stream
): React.ComponentProps<
  typeof MaterialIcons
>["name"] {
  if (
    stream.visibility ===
    "private"
  ) {
    return "lock";
  }

  if (
    stream.visibility ===
    "career"
  ) {
    return "school";
  }

  return "public";
}

export default function StreamCard({
  stream,
  liked = false,
  liking = false,
  onPress,
  onToggleLike,
}: StreamCardProps) {
  const {
    theme,
  } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir stream ${stream.title}`}
      onPress={
        onPress
      }
      style={({
        pressed,
      }) => ({
        overflow:
          "hidden",

        borderWidth: 1,

        borderColor:
          theme.colors.border
            .default,

        borderRadius:
          theme.radius.lg,

        backgroundColor:
          theme.colors.surface
            .card,

        opacity:
          pressed
            ? 0.84
            : 1,
      })}
    >
      <View
        style={{
          position:
            "relative",

          width:
            "100%",

          aspectRatio:
            16 / 9,

          alignItems:
            "center",

          justifyContent:
            "center",

          backgroundColor:
            "#101318",
        }}
      >
        {stream.thumbnailUrl ? (
          <Image
            source={{
              uri:
                stream.thumbnailUrl,
            }}
            resizeMode="cover"
            style={{
              width:
                "100%",

              height:
                "100%",
            }}
          />
        ) : (
          <MaterialIcons
            name="live-tv"
            size={52}
            color="#ffffff"
          />
        )}

        {stream.active ? (
          <View
            style={{
              position:
                "absolute",

              top: 10,
              left: 10,

              flexDirection:
                "row",

              alignItems:
                "center",

              gap: 6,

              paddingHorizontal:
                10,

              paddingVertical:
                5,

              borderRadius:
                999,

              backgroundColor:
                "#dc2626",
            }}
          >
            <View
              style={{
                width: 7,
                height: 7,

                borderRadius:
                  4,

                backgroundColor:
                  "#ffffff",
              }}
            />

            <AppText
              variant="captionMd"
              style={{
                color:
                  "#ffffff",

                fontWeight:
                  "700",
              }}
            >
              EN VIVO
            </AppText>
          </View>
        ) : null}

        <View
          style={{
            position:
              "absolute",

            right: 10,
            bottom: 10,

            flexDirection:
              "row",

            alignItems:
              "center",

            gap: 5,

            paddingHorizontal:
              9,

            paddingVertical:
              5,

            borderRadius:
              999,

            backgroundColor:
              "rgba(0,0,0,0.72)",
          }}
        >
          <MaterialIcons
            name="visibility"
            size={16}
            color="#ffffff"
          />

          <AppText
            variant="captionMd"
            style={{
              color:
                "#ffffff",
            }}
          >
            {stream.viewerCount ??
              0}
          </AppText>
        </View>
      </View>

      <View
        style={{
          gap:
            theme.spacing.sm,

          padding:
            theme.spacing.md,
        }}
      >
        <AppText
          variant="h3"
          numberOfLines={2}
        >
          {stream.title}
        </AppText>

        {stream.description ? (
          <AppText
            variant="bodySm"
            color="secondary"
            numberOfLines={2}
          >
            {
              stream.description
            }
          </AppText>
        ) : null}

        <View
          style={{
            flexDirection:
              "row",

            alignItems:
              "center",

            justifyContent:
              "space-between",

            gap:
              theme.spacing.sm,
          }}
        >
          <View
            style={{
              flexDirection:
                "row",

              alignItems:
                "center",

              gap:
                theme.spacing.xs,
            }}
          >
            <MaterialIcons
              name={
                getVisibilityIcon(
                  stream
                )
              }
              size={17}
              color={
                theme.colors.icon
                  .secondary
              }
            />

            <AppText
              variant="captionMd"
              color="secondary"
            >
              {getVisibilityLabel(
                stream
              )}
            </AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              liked
                ? "Quitar me gusta"
                : "Dar me gusta"
            }
            disabled={
              liking
            }
            hitSlop={10}
            onPress={(
              event
            ) => {
              event.stopPropagation();

              onToggleLike?.();
            }}
            style={{
              flexDirection:
                "row",

              alignItems:
                "center",

              gap: 5,

              padding:
                theme.spacing.xs,
            }}
          >
            <MaterialIcons
              name={
                liked
                  ? "favorite"
                  : "favorite-border"
              }
              size={21}
              color={
                liked
                  ? "#dc2626"
                  : theme.colors
                      .icon
                      .secondary
              }
            />

            <AppText
              variant="captionMd"
              color="secondary"
            >
              {
                stream.likes
                  ?.length ?? 0
              }
            </AppText>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}
