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
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppIconButton,
  AppText,
} from "../../atoms";

import AppModal from "../appModal/AppModal";
import SearchInput from "../searchInput/SearchInput";

export type SelectFieldOption = {
  value: string;
  label: string;
  description?: string;
};

type SelectFieldProps = {
  label: string;

  value?: string;

  options: SelectFieldOption[];

  onChange: (
    value: string
  ) => void;

  placeholder?: string;
  emptyLabel?: string;

  optional?: boolean;
  disabled?: boolean;

  searchable?: boolean;

  error?: string;
  hint?: string;
};

export default function SelectField({
  label,

  value = "",

  options,

  onChange,

  placeholder =
    "Seleccionar",

  emptyLabel =
    "Sin selección",

  optional = false,
  disabled = false,

  searchable = true,

  error,
  hint,
}: SelectFieldProps) {
  const { theme } =
    useAppTheme();

  const [
    modalVisible,
    setModalVisible,
  ] = useState(false);

  const [
    search,
    setSearch,
  ] = useState("");

  const selectedOption =
    options.find(
      (option) =>
        option.value === value
    );

  const filteredOptions =
    useMemo(() => {
      const normalized =
        search
          .trim()
          .toLowerCase();

      if (!normalized) {
        return options;
      }

      return options.filter(
        (option) =>
          option.label
            .toLowerCase()
            .includes(
              normalized
            ) ||
          option.description
            ?.toLowerCase()
            .includes(
              normalized
            )
      );
    }, [
      options,
      search,
    ]);

  const close = () => {
    setModalVisible(false);
    setSearch("");
  };

  const select = (
    nextValue: string
  ) => {
    onChange(nextValue);
    close();
  };

  return (
    <>
      <View
        style={{
          width: "100%",
          gap: theme.spacing.xs,
        }}
      >
        <AppText variant="labelSm">
          {label}
        </AppText>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          disabled={disabled}
          onPress={() => {
            setModalVisible(true);
          }}
          style={({
            pressed,
          }) => ({
            minHeight: 50,

            flexDirection: "row",
            alignItems: "center",

            gap: theme.spacing.md,

            paddingHorizontal:
              theme.spacing.md,

            borderWidth: 1,

            borderColor: error
              ? theme.colors.feedback.error
              : theme.colors.border.default,

            borderRadius:
              theme.radius.md,

            backgroundColor:
              pressed
                ? theme.colors.surface.subtle
                : theme.colors.surface.card,

            opacity: disabled
              ? 0.55
              : 1,
          })}
        >
          <MaterialIcons
            name="school"
            size={22}
            color={
              selectedOption
                ? theme.colors.text.accent
                : theme.colors.text.muted
            }
          />

          <View
            style={{
              flex: 1,
              gap: theme.spacing.xs,
            }}
          >
            <AppText
              variant="bodyMd"
              color={
                selectedOption
                  ? "primary"
                  : "muted"
              }
            >
              {selectedOption?.label ||
                placeholder}
            </AppText>

            {selectedOption?.description ? (
              <AppText
                variant="captionMd"
                color="secondary"
                numberOfLines={1}
              >
                {
                  selectedOption.description
                }
              </AppText>
            ) : null}
          </View>

          {value &&
          optional &&
          !disabled ? (
            <AppIconButton
              iconName="close"
              accessibilityLabel={`Quitar ${label}`}
              size={34}
              iconSize={18}
              onPress={() => {
                onChange("");
              }}
            />
          ) : (
            <MaterialIcons
              name="keyboard-arrow-down"
              size={24}
              color={
                theme.colors.text.secondary
              }
            />
          )}
        </Pressable>

        {error ? (
          <AppText
            variant="captionMd"
            color="error"
          >
            {error}
          </AppText>
        ) : hint ? (
          <AppText
            variant="captionMd"
            color="secondary"
          >
            {hint}
          </AppText>
        ) : null}
      </View>

      <AppModal
        visible={modalVisible}
        title={label}
        description="Selecciona una opción de la lista."
        onClose={close}
      >
        <View
          style={{
            gap: theme.spacing.md,
          }}
        >
          {searchable ? (
            <SearchInput
              value={search}
              onChangeText={
                setSearch
              }
              onClear={() => {
                setSearch("");
              }}
              placeholder="Buscar..."
            />
          ) : null}

          {optional ? (
            <Pressable
              onPress={() => {
                select("");
              }}
              style={({
                pressed,
              }) => ({
                minHeight: 48,

                flexDirection: "row",
                alignItems: "center",

                gap: theme.spacing.md,

                padding:
                  theme.spacing.md,

                borderRadius:
                  theme.radius.md,

                backgroundColor:
                  pressed
                    ? theme.colors.surface.subtle
                    : "transparent",
              })}
            >
              <MaterialIcons
                name="remove-circle-outline"
                size={22}
                color={
                  theme.colors.text.secondary
                }
              />

              <AppText variant="labelMd">
                {emptyLabel}
              </AppText>
            </Pressable>
          ) : null}

          <FlatList
            data={filteredOptions}

            keyExtractor={(
              item
            ) => item.value}

            keyboardShouldPersistTaps="handled"

            style={{
              maxHeight: 420,
            }}

            ListEmptyComponent={
              <View
                style={{
                  paddingVertical:
                    theme.spacing.xl,
                }}
              >
                <AppText
                  variant="bodySm"
                  color="secondary"
                  align="center"
                >
                  No existen opciones.
                </AppText>
              </View>
            }

            ItemSeparatorComponent={() => (
              <View
                style={{
                  height: 1,

                  backgroundColor:
                    theme.colors.divider,
                }}
              />
            )}

            renderItem={({
              item,
            }) => {
              const selected =
                item.value === value;

              return (
                <Pressable
                  onPress={() => {
                    select(
                      item.value
                    );
                  }}
                  style={({
                    pressed,
                  }) => ({
                    minHeight: 54,

                    flexDirection: "row",
                    alignItems: "center",

                    gap:
                      theme.spacing.md,

                    paddingVertical:
                      theme.spacing.md,

                    backgroundColor:
                      pressed
                        ? theme.colors.surface.subtle
                        : "transparent",
                  })}
                >
                  <View
                    style={{
                      flex: 1,
                      gap:
                        theme.spacing.xs,
                    }}
                  >
                    <AppText variant="labelMd">
                      {item.label}
                    </AppText>

                    {item.description ? (
                      <AppText
                        variant="captionMd"
                        color="secondary"
                      >
                        {
                          item.description
                        }
                      </AppText>
                    ) : null}
                  </View>

                  <MaterialIcons
                    name={
                      selected
                        ? "radio-button-checked"
                        : "radio-button-unchecked"
                    }
                    size={22}
                    color={
                      selected
                        ? theme.colors.brand.primary
                        : theme.colors.text.muted
                    }
                  />
                </Pressable>
              );
            }}
          />
        </View>
      </AppModal>
    </>
  );
}
