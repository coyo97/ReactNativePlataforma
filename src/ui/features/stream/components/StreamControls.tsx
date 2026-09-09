import React from "react";

import {
  Alert,
  Pressable,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../../shared/atoms";

type ControlButtonProps = {
  icon:
    React.ComponentProps<
      typeof MaterialIcons
    >["name"];

  label: string;

  danger?: boolean;
  active?: boolean;

  onPress: () => void;
};

type StreamControlsProps = {
  isStreamer: boolean;

  isCamOn: boolean;
  isMicOn: boolean;

  isScreenSharing: boolean;

  remoteAudioEnabled: boolean;

  viewerCount: number;

  onToggleCamera: () => void;

  onToggleMic: () => void;

  onSwitchCamera: () => void;

  onToggleScreen:
    () => void;

  onToggleRemoteAudio:
    () => void;

  onLeave: () => void;

  onFinish: () => void;
};

export default function StreamControls({
  isStreamer,

  isCamOn,
  isMicOn,

  isScreenSharing,

  remoteAudioEnabled,

  viewerCount,

  onToggleCamera,
  onToggleMic,
  onSwitchCamera,
  onToggleScreen,

  onToggleRemoteAudio,

  onLeave,
  onFinish,
}: StreamControlsProps) {
  const {
    theme,
  } = useAppTheme();

  const ControlButton = ({
    icon,
    label,
    danger = false,
    active = false,
    onPress,
  }: ControlButtonProps) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        label
      }
      onPress={
        onPress
      }
      style={({
        pressed,
      }) => ({
        minWidth: 64,

        alignItems:
          "center",

        gap:
          theme.spacing.xs,

        opacity:
          pressed
            ? 0.65
            : 1,
      })}
    >
      <View
        style={{
          width: 48,
          height: 48,

          alignItems:
            "center",

          justifyContent:
            "center",

          borderRadius: 24,

          backgroundColor:
            danger
              ? "#dc2626"
              : active
                ? theme
                    .colors
                    .brand
                    .primary
                : "#24272d",
        }}
      >
        <MaterialIcons
          name={icon}
          size={23}
          color="#ffffff"
        />
      </View>

      <AppText
        variant="captionMd"
        style={{
          color:
            "#ffffff",
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );

  return (
    <View
      style={{
        gap:
          theme.spacing.md,
      }}
    >
      <View
        style={{
          flexDirection:
            "row",

          alignItems:
            "center",

          justifyContent:
            "center",

          flexWrap:
            "wrap",

          gap:
            theme.spacing.md,

          padding:
            theme.spacing.md,

          borderRadius:
            theme.radius.lg,

          backgroundColor:
            "#111318",
        }}
      >
        {isStreamer ? (
          <>
            <ControlButton
              icon={
                isMicOn
                  ? "mic"
                  : "mic-off"
              }
              label={
                isMicOn
                  ? "Micrófono"
                  : "Silenciado"
              }
              active={
                isMicOn
              }
              onPress={
                onToggleMic
              }
            />

            <ControlButton
              icon={
                isCamOn
                  ? "videocam"
                  : "videocam-off"
              }
              label={
                isCamOn
                  ? "Cámara"
                  : "Apagada"
              }
              active={
                isCamOn
              }
              onPress={
                onToggleCamera
              }
            />

            <ControlButton
              icon="flip-camera-android"
              label="Cambiar"
              onPress={
                onSwitchCamera
              }
            />

            <ControlButton
              icon={
                isScreenSharing
                  ? "stop-screen-share"
                  : "present-to-all"
              }
              label={
                isScreenSharing
                  ? "Detener"
                  : "Pantalla"
              }
              active={
                isScreenSharing
              }
              onPress={
                onToggleScreen
              }
            />

            <ControlButton
              icon="call-end"
              label="Finalizar"
              danger
              onPress={() => {
                Alert.alert(
                  "Finalizar stream",

                  "¿Deseas finalizar la transmisión para todos?",

                  [
                    {
                      text:
                        "Cancelar",

                      style:
                        "cancel",
                    },

                    {
                      text:
                        "Finalizar",

                      style:
                        "destructive",

                      onPress:
                        onFinish,
                    },
                  ]
                );
              }}
            />
          </>
        ) : (
          <>
            <ControlButton
              icon={
                remoteAudioEnabled
                  ? "volume-up"
                  : "volume-off"
              }
              label={
                remoteAudioEnabled
                  ? "Audio"
                  : "Silenciado"
              }
              active={
                remoteAudioEnabled
              }
              onPress={
                onToggleRemoteAudio
              }
            />

            <ControlButton
              icon="call-end"
              label="Salir"
              danger
              onPress={
                onLeave
              }
            />
          </>
        )}
      </View>

      <View
        style={{
          flexDirection:
            "row",

          alignItems:
            "center",

          justifyContent:
            "center",

          gap:
            theme.spacing.xs,
        }}
      >
        <MaterialIcons
          name="visibility"
          size={18}
          color="#aeb3bd"
        />

        <AppText
          variant="captionMd"
          style={{
            color:
              "#aeb3bd",
          }}
        >
          {viewerCount}{" "}
          {viewerCount === 1
            ? "espectador"
            : "espectadores"}
        </AppText>
      </View>
    </View>
  );
}
