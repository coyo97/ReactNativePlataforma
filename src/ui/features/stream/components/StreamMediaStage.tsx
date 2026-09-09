import React, {
  useEffect,
  useMemo,
} from "react";

import {
  StyleSheet,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  RTCView,
  type MediaStream,
} from "react-native-webrtc";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../../shared/atoms";

type StreamMediaStageProps = {
  cameraStream:
    MediaStream | null;

  screenStream:
    MediaStream | null;

  cameraEnabled:
    boolean;

  localCamera?:
    boolean;
};

export default function StreamMediaStage({
  cameraStream,
  screenStream,
  cameraEnabled,
  localCamera = false,
}: StreamMediaStageProps) {
  const {
    theme,
  } =
    useAppTheme();

  /*
   * ========================================================
   * URLs WebRTC
   * ========================================================
   */
  const cameraUrl =
    useMemo(
      () => {
        if (
          !cameraStream
        ) {
          return null;
        }

        try {
          return cameraStream
            .toURL();
        } catch (
          error
        ) {
          console.error(
            "[CHECK 21][MEDIA-STAGE] camera toURL error",
            error
          );

          return null;
        }
      },
      [
        cameraStream,
      ]
    );

  const screenUrl =
    useMemo(
      () => {
        if (
          !screenStream
        ) {
          return null;
        }

        try {
          return screenStream
            .toURL();
        } catch (
          error
        ) {
          console.error(
            "[CHECK 21][MEDIA-STAGE] screen toURL error",
            error
          );

          return null;
        }
      },
      [
        screenStream,
      ]
    );

  const cameraVideoTracks =
    cameraStream
      ?.getVideoTracks() ??
    [];

  const cameraAudioTracks =
    cameraStream
      ?.getAudioTracks() ??
    [];

  const screenVideoTracks =
    screenStream
      ?.getVideoTracks() ??
    [];

  const hasCameraVideo =
    cameraVideoTracks
      .length >
    0;

  const hasScreenVideo =
    screenVideoTracks
      .length >
    0;

  /*
   * Un screenStream solamente cuenta
   * como pantalla visible cuando
   * realmente contiene video.
   */
  const hasScreen =
    Boolean(
      screenUrl &&
      hasScreenVideo
    );

  /*
   * ========================================================
   * LOG DE DIAGNÓSTICO VISUAL
   * ========================================================
   */
  useEffect(
    () => {
      console.log(
        "[CHECK 21][MEDIA-STAGE] render",
        {
          localCamera,

          cameraEnabled,

          /*
           * Camera.
           */
          hasCameraStream:
            Boolean(
              cameraStream
            ),

          cameraStreamId:
            cameraStream
              ?.id ??
            null,

          cameraUrl,

          cameraVideoTracks:
            cameraVideoTracks
              .length,

          cameraAudioTracks:
            cameraAudioTracks
              .length,

          cameraTracks:
            cameraStream
              ?.getTracks()
              .map(
                (
                  track
                ) => ({
                  id:
                    track.id,

                  kind:
                    track.kind,

                  enabled:
                    track.enabled,

                  readyState:
                    track.readyState,
                })
              ) ??
            [],

          /*
           * Screen.
           */
          hasScreenStream:
            Boolean(
              screenStream
            ),

          screenStreamId:
            screenStream
              ?.id ??
            null,

          screenUrl,

          screenVideoTracks:
            screenVideoTracks
              .length,

          screenTracks:
            screenStream
              ?.getTracks()
              .map(
                (
                  track
                ) => ({
                  id:
                    track.id,

                  kind:
                    track.kind,

                  enabled:
                    track.enabled,

                  readyState:
                    track.readyState,
                })
              ) ??
            [],

          /*
           * Qué decide pintar.
           */
          hasCameraVideo,

          hasScreen,
        }
      );
    },
    [
      localCamera,
      cameraEnabled,

      cameraStream,
      cameraUrl,

      screenStream,
      screenUrl,

      hasCameraVideo,
      hasScreen,
    ]
  );

  return (
    <View
      style={{
        position:
          "relative",

        width:
          "100%",

        aspectRatio:
          16 / 9,

        overflow:
          "hidden",

        alignItems:
          "center",

        justifyContent:
          "center",

        borderRadius:
          theme
            .radius
            .lg,

        backgroundColor:
          "#000000",
      }}
    >
      {/* ===================================================
          NIVEL PRINCIPAL

          Si existe pantalla compartida:
            pantalla = principal

          Si no:
            cámara = principal
          =================================================== */}

      {hasScreen &&
      screenUrl ? (
        <RTCView
          /*
           * Forzamos remount si cambia
           * el MediaStream remoto.
           */
          key={
            `screen-${screenUrl}`
          }

          streamURL={
            screenUrl
          }

          objectFit="contain"

          mirror={
            false
          }

          zOrder={0}

          style={
            StyleSheet
              .absoluteFillObject
          }
        />
      ) : (
        cameraEnabled &&
        cameraUrl &&
        hasCameraVideo
      ) ? (
        <RTCView
          key={
            `camera-${cameraUrl}`
          }

          streamURL={
            cameraUrl
          }

          objectFit="cover"

          /*
           * Solo hacemos mirror
           * del preview LOCAL.
           *
           * El viewer NO debe ver
           * al docente espejado.
           */
          mirror={
            localCamera
          }

          zOrder={0}

          style={
            StyleSheet
              .absoluteFillObject
          }
        />
      ) : (
        /* ===============================================
           PLACEHOLDER
           =============================================== */
        <View
          style={{
            alignItems:
              "center",

            justifyContent:
              "center",

            gap:
              theme
                .spacing
                .sm,
          }}
        >
          <MaterialIcons
            name={
              cameraEnabled
                ? "live-tv"
                : "videocam-off"
            }

            size={58}

            color="#ffffff"
          />

          <AppText
            variant="bodyMd"
            style={{
              color:
                "#ffffff",
            }}
          >
            {
              cameraEnabled
                ? "Esperando video…"
                : "Cámara desactivada"
            }
          </AppText>
        </View>
      )}

      {/* ===================================================
          CAMERA PiP

          Igual que WEB:

          cuando hay screenVideo,
          localVideo / remoteVideo
          pasa a miniatura.
          =================================================== */}
      {hasScreen &&
      cameraEnabled &&
      cameraUrl &&
      hasCameraVideo ? (
        <View
          pointerEvents="none"
          style={{
            position:
              "absolute",

            right:
              10,

            bottom:
              10,

            width:
              "30%",

            aspectRatio:
              16 / 9,

            overflow:
              "hidden",

            borderWidth:
              1,

            borderColor:
              "rgba(255,255,255,0.55)",

            borderRadius:
              theme
                .radius
                .md,

            backgroundColor:
              "#111111",
          }}
        >
          <RTCView
            key={
              `camera-pip-${cameraUrl}`
            }

            streamURL={
              cameraUrl
            }

            objectFit="cover"

            mirror={
              localCamera
            }

            zOrder={1}

            style={
              StyleSheet
                .absoluteFillObject
            }
          />
        </View>
      ) : null}
    </View>
  );
}
