import React, {
  useMemo,
  useState,
} from "react";

import {
  FlatList,
  Pressable,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useRouter,
} from "expo-router";

import type {
  StreamSection,
} from "../../../../types/stream";

import {
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  EmptyState,
  ErrorState,
  ScreenHeader,
} from "../../../shared/molecules";

import StreamTabs from "../components/streamTabs/StreamTabs";

import StreamCard from "../components/streamCard/StreamCard";

import {
  useStreamsFeed,
} from "../hooks/useStreamsFeed";

function getEmptyMessage(
  section:
    StreamSection
): {
  title: string;
  description: string;
} {
  if (
    section === "scheduled"
  ) {
    return {
      title:
        "No hay streams programados",

      description:
        "Las próximas transmisiones aparecerán aquí.",
    };
  }

  if (
    section === "ended"
  ) {
    return {
      title:
        "No hay transmisiones finalizadas",

      description:
        "Los streams terminados aparecerán en esta sección.",
    };
  }

  if (
    section === "mine"
  ) {
    return {
      title:
        "Todavía no creaste streams",

      description:
        "Crea una transmisión para comenzar.",
    };
  }

  return {
    title:
      "No hay streams en vivo",

    description:
      "En este momento no hay transmisiones activas.",
  };
}

export default function StreamsScreen() {
  const router =
    useRouter();

  const {
    theme,
  } = useAppTheme();

  const currentUserId =
    String(
      useAuthStore(
        (state) =>
          state.userId
      ) ?? ""
    );

  const [
    section,
    setSection,
  ] =
    useState<StreamSection>(
      "live"
    );

  const feed =
    useStreamsFeed(
      section,
      currentUserId
    );

  const empty =
    useMemo(
      () =>
        getEmptyMessage(
          section
        ),
      [section]
    );

  return (
    <View
      style={{
        flex: 1,

        backgroundColor:
          theme.colors.surface
            .screen,
      }}
    >
      <View
        style={{
          gap:
            theme.spacing.md,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingTop:
            theme.spacing
              .screenPaddingVertical,

          paddingBottom:
            theme.spacing.md,
        }}
      >
        <View
          style={{
            flexDirection:
              "row",

            alignItems:
              "center",

            gap:
              theme.spacing.md,
          }}
        >
          <View
            style={{
              flex: 1,
            }}
          >
            <ScreenHeader
              title="Streams"
              description="Transmisiones académicas en vivo y grabadas."
            />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Crear stream"
            onPress={() => {
              router.push(
                "/(stream)/create" as any
              );
            }}
            style={({
              pressed,
            }) => ({
              width: 46,
              height: 46,

              alignItems:
                "center",

              justifyContent:
                "center",

              borderRadius: 23,

              backgroundColor:
                theme.colors.brand
                  .primary,

              opacity:
                pressed
                  ? 0.75
                  : 1,
            })}
          >
            <MaterialIcons
              name="add"
              size={27}
              color={
                theme.colors.text
                  .inverse
              }
            />
          </Pressable>
        </View>

        <StreamTabs
          active={
            section
          }
          onChange={
            setSection
          }
        />
      </View>

      {feed.isLoading ? (
        <View
          style={{
            flex: 1,

            justifyContent:
              "center",
          }}
        >
          <Loader label="Cargando streams..." />
        </View>
      ) : feed.isError ? (
        <View
          style={{
            flex: 1,

            justifyContent:
              "center",

            paddingHorizontal:
              theme.spacing
                .screenPaddingHorizontal,
          }}
        >
          <ErrorState
            title="No se pudieron cargar los streams"
            message={
              (
                feed.error as any
              )?.message ||
              "Ocurrió un error al consultar las transmisiones."
            }
            onRetry={
              feed.refresh
            }
          />
        </View>
      ) : (
        <FlatList
          data={
            feed.streams
          }
          keyExtractor={(
            stream
          ) =>
            stream._id
          }
          showsVerticalScrollIndicator={
            false
          }
          refreshing={
            feed.isRefreshing
          }
          onRefresh={
            feed.refresh
          }
          contentContainerStyle={{
            flexGrow: 1,

            gap:
              theme.spacing.md,

            paddingHorizontal:
              theme.spacing
                .screenPaddingHorizontal,

            paddingBottom:
              theme.spacing.x4l,
          }}
          ListEmptyComponent={
            <EmptyState
              title={
                empty.title
              }
              description={
                empty.description
              }
              iconName="live-tv"
            />
          }
          renderItem={({
            item,
          }) => {
            const liked =
              item.likes?.includes(
                currentUserId
              );

            return (
              <StreamCard
                stream={item}
                liked={liked}
                liking={
                  feed.liking
                }
                onToggleLike={() => {
                  void feed.toggleLike({
                    streamId:
                      item._id,

                    liked,
                  });
                }}
                onPress={() => {
                  router.push({
                    pathname:
                      "/(stream)/[streamId]" as any,

                    params: {
                      streamId:
                        item._id,

                      title:
                        item.title,

                      visibility:
                        item.visibility,

                      isStreamer:
                        String(
                          section ===
                            "mine"
                        ),
                    },
                  });
                }}
              />
            );
          }}
        />
      )}
    </View>
  );
}
