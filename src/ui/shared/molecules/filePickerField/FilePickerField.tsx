import React from "react";

import {
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppButton,
  AppCard,
  AppText,
} from "../../atoms";

type FilePickerFieldProps = {
  label: string;
  description?: string;

  selectedFileName?: string;

  selectLabel?: string;
  changeLabel?: string;
  removeLabel?: string;

  disabled?: boolean;

  onSelect: () => void;
  onRemove?: () => void;

  style?: StyleProp<ViewStyle>;
};

export default function FilePickerField({
  label,
  description,

  selectedFileName,

  selectLabel = "Seleccionar archivo",
  changeLabel = "Cambiar archivo",
  removeLabel = "Quitar archivo",

  disabled = false,

  onSelect,
  onRemove,

  style,
}: FilePickerFieldProps) {
  const { theme } = useAppTheme();

  return (
    <AppCard
      variant="outlined"
      style={[
        {
          gap: theme.spacing.md,
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          gap: theme.spacing.md,
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,

            alignItems: "center",
            justifyContent: "center",

            borderRadius: theme.radius.md,

            backgroundColor:
              theme.colors.surface.subtle,
          }}
        >
          <MaterialIcons
            name={
              selectedFileName
                ? "description"
                : "attach-file"
            }
            size={24}
            color={
              theme.colors.icon.accent
            }
          />
        </View>

        <View
          style={{
            flex: 1,
            gap: theme.spacing.xs,
          }}
        >
          <AppText variant="labelMd">
            {label}
          </AppText>

          {selectedFileName ? (
            <AppText
              variant="bodySm"
              color="accent"
              numberOfLines={2}
            >
              {selectedFileName}
            </AppText>
          ) : description ? (
            <AppText
              variant="bodySm"
              color="secondary"
            >
              {description}
            </AppText>
          ) : null}
        </View>
      </View>

      <View
        style={{
          flexDirection: "row",
          gap: theme.spacing.sm,
        }}
      >
        <AppButton
          label={
            selectedFileName
              ? changeLabel
              : selectLabel
          }
          appearance="outline"
          disabled={disabled}
          onPress={onSelect}
          style={{
            flex: 1,
          }}
        />

        {selectedFileName &&
        onRemove ? (
          <AppButton
            label={removeLabel}
            variant="danger"
            appearance="outline"
            disabled={disabled}
            onPress={onRemove}
            style={{
              flex: 1,
            }}
          />
        ) : null}
      </View>
    </AppCard>
  );
}
