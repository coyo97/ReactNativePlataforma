import React, {
  useState,
} from "react";

import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useRouter,
} from "expo-router";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  useGroups,
} from "../hooks/useGroups";

export default function CreateGroupScreen() {
  const router =
    useRouter();

  const { theme } =
    useAppTheme();

  const groupsFeed =
    useGroups();

  const [
    name,
    setName,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null
    );

  const submit =
    async () => {
      if (!name.trim()) {
        setError(
          "Escribe el nombre del grupo."
        );

        return;
      }

      try {
        setError(null);

        const created =
          await groupsFeed.createGroup({
            name:
              name.trim(),

            description:
              description.trim(),
          });

        router.replace({
          pathname:
            "/(messages)/group/[groupId]" as any,

          params: {
            groupId:
              created._id,

            groupName:
              created.name,
          },
        });
      } catch (
        submitError: any
      ) {
        setError(
          submitError?.message ||
            "No se pudo crear el grupo."
        );
      }
    };

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,

        backgroundColor:
          theme.colors.surface
            .screen,
      }}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : "height"
      }
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",

          gap:
            theme.spacing.md,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingVertical:
            theme.spacing.md,

          borderBottomWidth: 1,

          borderBottomColor:
            theme.colors.divider,
        }}
      >
        <Pressable
          onPress={() => {
            router.back();
          }}
        >
          <MaterialIcons
            name="arrow-back"
            size={24}
            color={
              theme.colors.icon
                .primary
            }
          />
        </Pressable>

        <Text
          style={{
            color:
              theme.colors.text
                .primary,

            fontSize: 19,
            fontWeight: "700",
          }}
        >
          Crear grupo
        </Text>
      </View>

      <View
        style={{
          gap:
            theme.spacing.lg,

          padding:
            theme.spacing
              .screenPaddingHorizontal,
        }}
      >
        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <Text
            style={{
              color:
                theme.colors.text
                  .primary,

              fontWeight: "600",
            }}
          >
            Nombre del grupo
          </Text>

          <TextInput
            value={name}
            onChangeText={
              setName
            }
            placeholder="Ej. Derecho Civil"
            placeholderTextColor={
              theme.colors.text
                .secondary
            }
            maxLength={100}
            style={{
              minHeight: 48,

              paddingHorizontal:
                theme.spacing.md,

              borderWidth: 1,

              borderColor:
                theme.colors.border
                  .default,

              borderRadius:
                theme.radius.md,

              color:
                theme.colors.text
                  .primary,

              backgroundColor:
                theme.colors.surface
                  .card,
            }}
          />
        </View>

        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <Text
            style={{
              color:
                theme.colors.text
                  .primary,

              fontWeight: "600",
            }}
          >
            Descripción
          </Text>

          <TextInput
            value={
              description
            }
            onChangeText={
              setDescription
            }
            placeholder="Describe el propósito del grupo"
            placeholderTextColor={
              theme.colors.text
                .secondary
            }
            multiline
            maxLength={500}
            textAlignVertical="top"
            style={{
              minHeight: 110,

              padding:
                theme.spacing.md,

              borderWidth: 1,

              borderColor:
                theme.colors.border
                  .default,

              borderRadius:
                theme.radius.md,

              color:
                theme.colors.text
                  .primary,

              backgroundColor:
                theme.colors.surface
                  .card,
            }}
          />
        </View>

        {error ? (
          <Text
            style={{
              color:
                theme.colors
                  .feedback.error,
            }}
          >
            {error}
          </Text>
        ) : null}

        <Pressable
          disabled={
            groupsFeed.creating ||
            !name.trim()
          }
          onPress={() => {
            void submit();
          }}
          style={({
            pressed,
          }) => ({
            minHeight: 48,

            alignItems: "center",
            justifyContent:
              "center",

            borderRadius:
              theme.radius.md,

            backgroundColor:
              theme.colors.brand
                .primary,

            opacity:
              groupsFeed.creating ||
              !name.trim()
                ? 0.5
                : pressed
                  ? 0.8
                  : 1,
          })}
        >
          <Text
            style={{
              color:
                theme.colors.text
                  .inverse,

              fontWeight: "700",
            }}
          >
            {groupsFeed.creating
              ? "Creando..."
              : "Crear grupo"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
