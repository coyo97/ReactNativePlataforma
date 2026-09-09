import React, {
  type ReactNode,
} from "react";

import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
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

export type AppModalProps = {
  visible: boolean;

  title: string;
  description?: string;

  children: ReactNode;

  onClose: () => void;

  closeOnBackdrop?: boolean;
  dismissible?: boolean;

  maxWidth?: number;

  contentStyle?: StyleProp<ViewStyle>;
};

export default function AppModal({
  visible,

  title,
  description,

  children,

  onClose,

  closeOnBackdrop = true,
  dismissible = true,

  maxWidth = 520,

  contentStyle,
}: AppModalProps) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();

  const handleBackdropPress = () => {
    if (
      closeOnBackdrop &&
      dismissible
    ) {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (dismissible) {
          onClose();
        }
      }}
    >
      <KeyboardAvoidingView
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
        style={{
          flex: 1,
        }}
      >
        <Pressable
          onPress={handleBackdropPress}
          style={{
            flex: 1,

            justifyContent: "center",

            paddingTop:
              insets.top +
              theme.spacing.lg,

            paddingBottom:
              insets.bottom +
              theme.spacing.lg,

            paddingHorizontal:
              theme.spacing.lg,

            backgroundColor:
              theme.colors.overlay.backdrop,
          }}
        >
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
            }}
            style={{
              width: "100%",
              maxWidth,

              maxHeight: "90%",

              alignSelf: "center",

              overflow: "hidden",

              borderWidth: 1,

              borderColor:
                theme.colors.border.default,

              borderRadius:
                theme.radius.md2x,

              backgroundColor:
                theme.colors.surface.elevated,

              ...theme.shadows.lg,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-start",

                paddingHorizontal:
                  theme.spacing.lg,

                paddingTop:
                  theme.spacing.lg,

                paddingBottom:
                  theme.spacing.md,

                gap: theme.spacing.md,

                borderBottomWidth: 1,

                borderBottomColor:
                  theme.colors.divider,
              }}
            >
              <View
                style={{
                  flex: 1,
                  gap: theme.spacing.xs,
                }}
              >
                <AppText variant="labelLg">
                  {title}
                </AppText>

                {description ? (
                  <AppText
                    variant="bodySm"
                    color="secondary"
                  >
                    {description}
                  </AppText>
                ) : null}
              </View>

              {dismissible ? (
                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Cerrar"
                  style={({ pressed }) => ({
                    width: 38,
                    height: 38,

                    alignItems: "center",
                    justifyContent: "center",

                    borderWidth: 1,

                    borderColor:
                      theme.colors.border.default,

                    borderRadius:
                      theme.radius.infinity,

                    backgroundColor: pressed
                      ? theme.colors.surface.subtle
                      : theme.colors.surface.card,
                  })}
                >
                  <MaterialIcons
                    name="close"
                    size={21}
                    color={
                      theme.colors.icon.primary
                    }
                  />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                {
                  padding:
                    theme.spacing.lg,
                },

                contentStyle,
              ]}
            >
              {children}
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
