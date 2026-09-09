import React from "react";

import {
  Modal,
  Pressable,
  View,
} from "react-native";

import {
  Image,
} from "expo-image";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  StatusBar,
} from "expo-status-bar";

import {
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
  AppText,
} from "../../../../shared/atoms";

type MessageImageViewerProps = {
  visible: boolean;
  uri?: string | null;

  title?: string;

  onClose: () => void;
};

export default function MessageImageViewer({
  visible,
  uri,
  title = "Imagen",
  onClose,
}: MessageImageViewerProps) {
  const insets =
    useSafeAreaInsets();

  if (!uri) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      statusBarTranslucent
      onRequestClose={
        onClose
      }
    >
      <StatusBar
        style="light"
        backgroundColor="#000000"
      />

      <View
        style={{
          flex: 1,

          backgroundColor:
            "#000000",
        }}
      >
        <View
          style={{
            position:
              "absolute",

            top: 0,
            left: 0,
            right: 0,

            zIndex: 10,

            minHeight:
              insets.top + 58,

            flexDirection:
              "row",

            alignItems:
              "center",

            gap: 14,

            paddingTop:
              insets.top,

            paddingHorizontal:
              14,

            backgroundColor:
              "rgba(0,0,0,0.72)",
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar imagen"
            hitSlop={10}
            onPress={onClose}
            style={({
              pressed,
            }) => ({
              width: 44,
              height: 44,

              alignItems:
                "center",

              justifyContent:
                "center",

              borderRadius: 22,

              opacity:
                pressed
                  ? 0.65
                  : 1,
            })}
          >
            <MaterialIcons
              name="arrow-back"
              size={27}
              color="#ffffff"
            />
          </Pressable>

          <AppText
            variant="labelMd"
            numberOfLines={1}
            style={{
              flex: 1,

              color:
                "#ffffff",
            }}
          >
            {title}
          </AppText>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar visor"
            hitSlop={10}
            onPress={onClose}
            style={({
              pressed,
            }) => ({
              width: 44,
              height: 44,

              alignItems:
                "center",

              justifyContent:
                "center",

              borderRadius: 22,

              opacity:
                pressed
                  ? 0.65
                  : 1,
            })}
          >
            <MaterialIcons
              name="close"
              size={25}
              color="#ffffff"
            />
          </Pressable>
        </View>

        <Image
          source={{
            uri,
          }}
          contentFit="contain"
          transition={150}
          style={{
            flex: 1,

            width:
              "100%",

            height:
              "100%",

            backgroundColor:
              "#000000",
          }}
        />
      </View>
    </Modal>
  );
}
