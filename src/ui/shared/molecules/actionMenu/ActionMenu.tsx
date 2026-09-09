import React, {
  type ComponentProps,
} from "react";

import {
  Modal,
  Pressable,
  StyleSheet,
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
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../atoms";

type MaterialIconName =
  ComponentProps<
    typeof MaterialIcons
  >["name"];

export type ActionMenuItem = {
  key: string;

  label: string;
  iconName:
    MaterialIconName;

  onPress: () => void;

  variant?:
    | "default"
    | "danger";

  disabled?: boolean;
  hidden?: boolean;
};

type ActionMenuProps = {
  visible: boolean;

  title?: string;

  items:
    ActionMenuItem[];

  onClose: () => void;
};

export default function ActionMenu({
  visible,

  title = "Opciones",

  items,

  onClose,
}: ActionMenuProps) {
  const { theme } =
    useAppTheme();

  const insets =
    useSafeAreaInsets();

  const visibleItems =
    items.filter(
      (item) =>
        !item.hidden
    );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={
        onClose
      }
    >
      <View
        style={{
          flex: 1,
          justifyContent:
            "flex-end",
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar menú"
          onPress={onClose}
          style={{
            ...StyleSheet.absoluteFillObject,

            backgroundColor:
              theme.colors.overlay
                .backdrop,
          }}
        />

        <View
          style={{
            paddingHorizontal:
              theme.spacing
                .screenPaddingHorizontal,

            paddingTop:
              theme.spacing.md,

            paddingBottom:
              Math.max(
                insets.bottom,
                theme.spacing.md
              ),

            gap:
              theme.spacing.sm,

            borderTopLeftRadius:
              theme.radius.md,

            borderTopRightRadius:
              theme.radius.md,

            backgroundColor:
              theme.colors.surface
                .card,
          }}
        >
          <View
            style={{
              width: 42,
              height: 4,

              alignSelf:
                "center",

              marginBottom:
                theme.spacing.sm,

              borderRadius:
                theme.radius
                  .infinity,

              backgroundColor:
                theme.colors.border
                  .strong,
            }}
          />

          <AppText
            variant="labelLg"
          >
            {title}
          </AppText>

          {visibleItems.map(
            (item) => {
              const danger =
                item.variant ===
                "danger";

              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="button"
                  accessibilityLabel={
                    item.label
                  }
                  disabled={
                    item.disabled
                  }
                  onPress={() => {
                    onClose();
                    item.onPress();
                  }}
                  style={({
                    pressed,
                  }) => ({
                    minHeight: 50,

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
                            .surface
                            .subtle
                        : "transparent",

                    opacity:
                      item.disabled
                        ? 0.45
                        : 1,
                  })}
                >
                  <MaterialIcons
                    name={
                      item.iconName
                    }
                    size={23}
                    color={
                      danger
                        ? theme.colors
                            .feedback
                            .error
                        : theme.colors
                            .text
                            .secondary
                    }
                  />

                  <AppText
                    variant="labelMd"
                    style={{
                      color:
                        danger
                          ? theme
                              .colors
                              .feedback
                              .error
                          : theme
                              .colors
                              .text
                              .primary,
                    }}
                  >
                    {item.label}
                  </AppText>
                </Pressable>
              );
            }
          )}
        </View>
      </View>
    </Modal>
  );
}
