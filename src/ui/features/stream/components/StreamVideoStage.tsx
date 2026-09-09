import React from "react";

import {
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

type StreamVideoStageProps = {
  stream:
    MediaStream | null;

  local?: boolean;
  cameraEnabled?: boolean;
};

export default function StreamVideoStage({
  stream,
  local = false,
  cameraEnabled = true,
}: StreamVideoStageProps) {
  const {
    theme,
  } = useAppTheme();

  return (
    <View
      style={{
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
          theme.radius.lg,

        backgroundColor:
          "#050505",
      }}
    >
      {stream &&
      cameraEnabled ? (
        <RTCView
          streamURL={
            stream.toURL()
          }
          objectFit="cover"
          mirror={local}
          zOrder={0}
          style={{
            width:
              "100%",

            height:
              "100%",
          }}
        />
      ) : (
        <View
          style={{
            alignItems:
              "center",

            gap:
              theme.spacing.sm,
          }}
        >
          <MaterialIcons
            name={
              cameraEnabled
                ? "live-tv"
                : "videocam-off"
            }
            size={62}
            color="#ffffff"
          />

          <AppText
            variant="bodyMd"
            style={{
              color:
                "#ffffff",
            }}
          >
            {cameraEnabled
              ? "Esperando video…"
              : "Cámara desactivada"}
          </AppText>
        </View>
      )}
    </View>
  );
}
