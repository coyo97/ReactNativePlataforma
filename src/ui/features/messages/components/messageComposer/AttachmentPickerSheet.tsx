import React from "react";

import {
  Modal,
  Pressable,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppIconButton,
  AppText,
} from "../../../../shared/atoms";

type AttachmentPickerSheetProps = {
  visible: boolean;
  disabled?: boolean;

  onClose: () => void;

  onCamera: () => void;
  onGallery: () => void;
  onDocument: () => void;
};

type AttachmentActionProps = {
  iconName:
    React.ComponentProps<
      typeof MaterialIcons
    >["name"];

  title: string;
  description: string;

  disabled?: boolean;

  onPress: () => void;
};

export default function AttachmentPickerSheet({
  visible,
  disabled = false,

  onClose,

  onCamera,
  onGallery,
  onDocument,
}: AttachmentPickerSheetProps) {
  const {
    theme,
  } = useAppTheme();

  const insets =
    useSafeAreaInsets();

  const renderAction = ({
    iconName,
    title,
    description,
    disabled:
      actionDisabled = false,
    onPress,
  }: AttachmentActionProps) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={
        disabled ||
        actionDisabled
      }
      onPress={onPress}
      style={({
        pressed,
      }) => ({
        minHeight: 66,

        flexDirection:
          "row",

        alignItems:
          "center",

        gap:
          theme.spacing.md,

        paddingHorizontal:
          theme.spacing.md,

        paddingVertical:
          theme.spacing.sm,

        borderRadius:
          theme.radius.md,

        backgroundColor:
          pressed
            ? theme.colors
                .surface.subtle
            : "transparent",

        opacity:
          disabled ||
          actionDisabled
            ? 0.5
            : 1,
      })}
    >
      <View
        style={{
          width: 44,
          height: 44,

          alignItems:
            "center",

          justifyContent:
            "center",

          borderRadius: 22,

          backgroundColor:
            theme.colors.surface
              .subtle,
        }}
      >
        <MaterialIcons
          name={iconName}
          size={23}
          color={
            theme.colors.brand
              .primary
          }
        />
      </View>

      <View
        style={{
          flex: 1,

          gap:
            theme.spacing.xs,
        }}
      >
        <AppText variant="labelMd">
          {title}
        </AppText>

        <AppText
          variant="bodySm"
          color="secondary"
        >
          {description}
        </AppText>
      </View>

      <MaterialIcons
        name="chevron-right"
        size={21}
        color={
          theme.colors.icon
            .secondary
        }
      />
    </Pressable>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={
        onClose
      }
    >
      <Pressable
        onPress={onClose}
        style={{
          flex: 1,

          justifyContent:
            "flex-end",

          backgroundColor:
            theme.colors.overlay
              .backdrop,
        }}
      >
        <Pressable
          onPress={(
            event
          ) => {
            event.stopPropagation();
          }}
          style={{
            paddingHorizontal:
              theme.spacing.md,

            paddingTop:
              theme.spacing.md,

            paddingBottom:
              Math.max(
                insets.bottom,
                theme.spacing.xl
              ),

            borderTopLeftRadius:
              24,

            borderTopRightRadius:
              24,

            backgroundColor:
              theme.colors.surface
                .card,
          }}
        >
          <View
            style={{
              alignItems:
                "center",

              marginBottom:
                theme.spacing.sm,
            }}
          >
            <View
              style={{
                width: 42,
                height: 4,

                borderRadius: 999,

                backgroundColor:
                  theme.colors.border
                    .default,
              }}
            />
          </View>

          <View
            style={{
              flexDirection:
                "row",

              alignItems:
                "center",

              justifyContent:
                "space-between",

              paddingHorizontal:
                theme.spacing.sm,

              marginBottom:
                theme.spacing.sm,
            }}
          >
            <AppText variant="h3">
              Adjuntar
            </AppText>

            <AppIconButton
              iconName="close"
              accessibilityLabel="Cerrar opciones"
              onPress={onClose}
            />
          </View>

          {renderAction({
            iconName:
              "photo-camera",

            title:
              "Tomar fotografía",

            description:
              "Abre la cámara y permite recortar la imagen.",

            onPress:
              onCamera,
          })}

          {renderAction({
            iconName:
              "photo-library",

            title:
              "Elegir de galería",

            description:
              "Selecciona una imagen existente.",

            onPress:
              onGallery,
          })}

          {renderAction({
            iconName:
              "insert-drive-file",

            title:
              "Elegir archivo",

            description:
              "Adjunta un PDF, documento u otro archivo.",

            onPress:
              onDocument,
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
