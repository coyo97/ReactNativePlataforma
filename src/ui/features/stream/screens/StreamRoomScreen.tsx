import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Pressable,
  TextInput,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  endStream as endStreamHttp,
  registerStreamView,
} from "../../../../async/services/streamService";

import type {
  StreamVisibility,
} from "../../../../types/stream";

import {
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../../shared/atoms";

import StreamChatPanel from "../components/StreamChatPanel";

import StreamControls from "../components/StreamControls";

import StreamMediaStage from "../components/StreamMediaStage";

import {
  useNativeScreenShare,
} from "../hooks/useNativeScreenShare";

import {
  useNativeStreamConnection,
} from "../hooks/useNativeStreamConnection";

import {
  useStreamChat,
} from "../hooks/useStreamChat";

import {
  useStreamsFeed,
} from "../hooks/useStreamsFeed";

export default function StreamRoomScreen() {
  const router =
    useRouter();

  const params =
    useLocalSearchParams<{
      streamId?: string;
      title?: string;
      visibility?: string;
      isStreamer?: string;
      accessCode?: string;
    }>();

  const {
    theme,
  } = useAppTheme();

  const currentUserId =
    String(
      useAuthStore(
        (
          state
        ) =>
          state.userId
      ) ?? ""
    );

  const feed =
    useStreamsFeed(
      "live",
      currentUserId
    );

  const streamId =
    typeof params.streamId ===
      "string"
      ? params.streamId
      : "";

  const title =
    typeof params.title ===
      "string"
      ? params.title
      : "Transmisión";

  const visibility =
    params.visibility as
      | StreamVisibility
      | undefined;

  const isStreamer =
    params.isStreamer ===
    "true";

  const [
    accessCode,
    setAccessCode,
  ] =
    useState(
      typeof params.accessCode ===
        "string"
        ? params.accessCode
        : ""
    );

  const [
    joined,
    setJoined,
  ] =
    useState(
      isStreamer
    );

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState<
      string | null
    >(
      null
    );

  const handleStreamEnd =
    useCallback(
      () => {
        router.replace(
          "/(stream)" as any
        );
      },
      [
        router,
      ]
    );

  /*
   * ========================================================
   * CÁMARA / MIC
   * ========================================================
   */
  const connection =
    useNativeStreamConnection({
      enabled:
        joined,

      streamId,

      isStreamer,

      accessCode:
        visibility ===
          "private"
          ? accessCode
          : undefined,

      onStreamEnd:
        handleStreamEnd,
    });

  /*
   * El backend ya entrega socketId
   * actualizado para cada viewer.
   */
  const viewerSocketIds =
    connection
      .viewerSocketIds;

  /*
   * ========================================================
   * SCREEN SHARE
   * ========================================================
   */
  const screenShare =
    useNativeScreenShare({
      enabled:
        joined,

      streamId,

      isStreamer,

      viewerSocketIds,
    });

  /*
   * ========================================================
   * CHAT
   * ========================================================
   */
  const chat =
    useStreamChat(
      streamId,
      joined
    );

  /*
   * ========================================================
   * DIAGNÓSTICO MEDIA
   *
   * Este log nos dice si el MediaStream
   * ya llegó al nivel de la pantalla.
   * ========================================================
   */
  useEffect(
    () => {
      const cameraStream =
        isStreamer
          ? connection
              .localStream
          : connection
              .remoteStream;

      const screenStream =
        isStreamer
          ? screenShare
              .localScreenStream
          : screenShare
              .remoteScreenStream;

      console.log(
        "[CHECK 20][ROOM] media",
        {
          role:
            isStreamer
              ? "HOST"
              : "VIEWER",

          joined,

          socketId:
            connection.socketId ??
            null,

          connected:
            connection.connected,

          /*
           * Cámara.
           */
          cameraStreamId:
            cameraStream
              ?.id ??
            null,

          cameraAudioTracks:
            cameraStream
              ?.getAudioTracks()
              .length ??
            0,

          cameraVideoTracks:
            cameraStream
              ?.getVideoTracks()
              .length ??
            0,

          cameraUrl:
            cameraStream
              ? cameraStream
                  .toURL()
              : null,

          /*
           * Screen share.
           */
          isScreenSharing:
            screenShare
              .isScreenSharing,

          screenStreamId:
            screenStream
              ?.id ??
            null,

          screenVideoTracks:
            screenStream
              ?.getVideoTracks()
              .length ??
            0,

          screenUrl:
            screenStream
              ? screenStream
                  .toURL()
              : null,

          /*
           * Destinos conocidos
           * por el host.
           */
          viewerSocketIds:
            viewerSocketIds,
        }
      );
    },
    [
      joined,
      isStreamer,

      connection.localStream,
      connection.remoteStream,
      connection.socketId,
      connection.connected,

      screenShare.localScreenStream,
      screenShare.remoteScreenStream,
      screenShare.isScreenSharing,

      viewerSocketIds,
    ]
  );

  /*
   * Registrar vista HTTP.
   */
  useEffect(
    () => {
      if (
        !streamId
      ) {
        return;
      }

      void registerStreamView(
        streamId
      ).catch(
        () =>
          undefined
      );
    },
    [
      streamId,
    ]
  );

  /*
   * ========================================================
   * JOIN HTTP
   * ========================================================
   */
  const join =
    async () => {
      try {
        setErrorMessage(
          null
        );

        await feed.join({
          streamId,

          accessCode:
            visibility ===
              "private"
              ? accessCode
              : undefined,
        });

        setJoined(
          true
        );
      } catch (
        error: any
      ) {
        setErrorMessage(
          error?.message ||
            "No se pudo ingresar a la transmisión."
        );
      }
    };

  /*
   * ========================================================
   * STREAMS QUE REALMENTE VAN A LA UI
   * ========================================================
   *
   * HOST:
   *
   * cameraStream = localStream
   * screenStream = localScreenStream
   *
   * VIEWER:
   *
   * cameraStream = remoteStream
   * screenStream = remoteScreenStream
   */
  const cameraStream =
    isStreamer
      ? connection
          .localStream
      : connection
          .remoteStream;

  const screenStream =
    isStreamer
      ? screenShare
          .localScreenStream
      : screenShare
          .remoteScreenStream;

  return (
    <View
      style={{
        flex:
          1,

        backgroundColor:
          "#05070a",
      }}
    >
      {/* ===================================================
          HEADER
          =================================================== */}
      <View
        style={{
          minHeight:
            58,

          flexDirection:
            "row",

          alignItems:
            "center",

          gap:
            theme
              .spacing
              .md,

          paddingHorizontal:
            theme
              .spacing
              .screenPaddingHorizontal,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={
            () => {
              if (
                joined
              ) {
                screenShare
                  .stopScreenShare(
                    false
                  );

                connection.leave();
              }

              router.back();
            }
          }
        >
          <MaterialIcons
            name="arrow-back"
            size={26}
            color="#ffffff"
          />
        </Pressable>

        <View
          style={{
            flex:
              1,
          }}
        >
          <AppText
            variant="h3"
            numberOfLines={1}
            style={{
              color:
                "#ffffff",
            }}
          >
            {title}
          </AppText>

          <AppText
            variant="captionMd"
            style={{
              color:
                "#b6bac3",
            }}
          >
            {
              isStreamer
                ? "Eres el anfitrión"
                : joined
                  ? "Conectado a la transmisión"
                  : "Sala de espera"
            }
          </AppText>
        </View>
      </View>

      {/* ===================================================
          SALA ACTIVA
          =================================================== */}
      {joined ? (
        <View
          style={{
            flex:
              1,

            gap:
              theme
                .spacing
                .lg,

            padding:
              theme
                .spacing
                .screenPaddingHorizontal,

            paddingBottom:
              theme
                .spacing
                .md,
          }}
        >
          {/* ===============================================
              MEDIA

              Este es el equivalente móvil de:

              WEB:
                localVideo
                remoteVideo
                screenVideo

              MOBILE:
                localStream / remoteStream
                localScreenStream / remoteScreenStream
              =============================================== */}
          <StreamMediaStage
            cameraStream={
              cameraStream
            }
            screenStream={
              screenStream
            }

            /*
             * Para el HOST respetamos
             * el control real de cámara.
             *
             * Para VIEWER dejamos true:
             * si aún no llegó remoteStream,
             * StreamMediaStage mostrará
             * "Esperando video".
             */
            cameraEnabled={
              isStreamer
                ? connection
                    .isCamOn
                : true
            }

            localCamera={
              isStreamer
            }
          />

          {/* ===============================================
              CONTROLES
              =============================================== */}
          <StreamControls
            isStreamer={
              isStreamer
            }

            isCamOn={
              connection
                .isCamOn
            }

            isMicOn={
              connection
                .isMicOn
            }

            isScreenSharing={
              screenShare
                .isScreenSharing
            }

            remoteAudioEnabled={
              connection
                .remoteAudioEnabled
            }

            viewerCount={
              connection
                .viewers
                .length
            }

            onToggleCamera={
              connection
                .toggleCamera
            }

            onToggleMic={
              connection
                .toggleMic
            }

            onSwitchCamera={
              connection
                .switchCamera
            }

            onToggleScreen={
              () => {
                if (
                  screenShare
                    .isScreenSharing
                ) {
                  screenShare
                    .stopScreenShare();

                  return;
                }

                void screenShare
                  .startScreenShare();
              }
            }

            onToggleRemoteAudio={
              connection
                .toggleRemoteAudio
            }

            onLeave={
              () => {
                screenShare
                  .stopScreenShare(
                    false
                  );

                connection.leave();

                router.replace(
                  "/(stream)" as any
                );
              }
            }

            onFinish={
              () => {
                screenShare
                  .stopScreenShare();

                connection.finish();

                void endStreamHttp(
                  streamId
                ).catch(
                  console.error
                );

                router.replace(
                  "/(stream)" as any
                );
              }
            }
          />

          {/* ===============================================
              ERRORES
              =============================================== */}
          {connection
            .errorMessage ? (
            <AppText
              variant="bodySm"
              style={{
                color:
                  "#f87171",
              }}
            >
              {
                connection
                  .errorMessage
              }
            </AppText>
          ) : null}

          {screenShare
            .errorMessage ? (
            <AppText
              variant="bodySm"
              style={{
                color:
                  "#f87171",
              }}
            >
              {
                screenShare
                  .errorMessage
              }
            </AppText>
          ) : null}

          {/* ===============================================
              CHAT
              =============================================== */}
          <View
            style={{
              flex:
                1,

              minHeight:
                0,
            }}
          >
            <StreamChatPanel
              messages={
                chat.messages
              }

              currentUserId={
                currentUserId
              }

              onSend={
                chat.sendMessage
              }
            />
          </View>
        </View>
      ) : (
        /* =================================================
           SALA DE ESPERA
           ================================================= */
        <View
          style={{
            flex:
              1,

            alignItems:
              "center",

            justifyContent:
              "center",

            gap:
              theme
                .spacing
                .lg,

            padding:
              theme
                .spacing
                .screenPaddingHorizontal,
          }}
        >
          <View
            style={{
              width:
                "100%",

              aspectRatio:
                16 / 9,

              alignItems:
                "center",

              justifyContent:
                "center",

              gap:
                theme
                  .spacing
                  .sm,

              borderRadius:
                theme
                  .radius
                  .lg,

              backgroundColor:
                "#11151b",
            }}
          >
            <MaterialIcons
              name="videocam"
              size={68}
              color="#ffffff"
            />

            <AppText
              variant="bodyMd"
              style={{
                color:
                  "#ffffff",
              }}
            >
              Ingresa para ver la transmisión.
            </AppText>
          </View>

          {visibility ===
          "private" ? (
            <TextInput
              value={
                accessCode
              }

              onChangeText={
                setAccessCode
              }

              placeholder="Código de acceso"

              placeholderTextColor="#8c929d"

              autoCapitalize="characters"

              maxLength={12}

              style={{
                width:
                  "100%",

                minHeight:
                  48,

                paddingHorizontal:
                  theme
                    .spacing
                    .md,

                borderWidth:
                  1,

                borderColor:
                  "#4b5563",

                borderRadius:
                  theme
                    .radius
                    .md,

                color:
                  "#ffffff",

                backgroundColor:
                  "#11151b",
              }}
            />
          ) : null}

          <Pressable
            disabled={
              feed.joining ||
              (
                visibility ===
                  "private" &&
                accessCode.length <
                  6
              )
            }

            onPress={
              () => {
                void join();
              }
            }

            style={
              ({
                pressed,
              }) => ({
                width:
                  "100%",

                minHeight:
                  50,

                alignItems:
                  "center",

                justifyContent:
                  "center",

                borderRadius:
                  theme
                    .radius
                    .md,

                backgroundColor:
                  theme
                    .colors
                    .brand
                    .primary,

                opacity:
                  feed.joining ||
                  (
                    visibility ===
                      "private" &&
                    accessCode.length <
                      6
                  )
                    ? 0.5
                    : pressed
                      ? 0.75
                      : 1,
              })
            }
          >
            <AppText
              variant="labelMd"
              style={{
                color:
                  "#ffffff",
              }}
            >
              {
                feed.joining
                  ? "Ingresando..."
                  : "Entrar al stream"
              }
            </AppText>
          </Pressable>

          {errorMessage ? (
            <AppText
              variant="bodySm"
              style={{
                color:
                  "#f87171",
              }}
            >
              {errorMessage}
            </AppText>
          ) : null}
        </View>
      )}
    </View>
  );
}
