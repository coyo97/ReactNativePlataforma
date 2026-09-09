import React, {
  useMemo,
  useState,
} from "react";

import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useRouter,
} from "expo-router";

import type {
  StreamVisibility,
} from "../../../../types/stream";

import {
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../../shared/atoms";

import {
  useStreamsFeed,
} from "../hooks/useStreamsFeed";

const CODE_REGEXP =
  /^[A-Za-z0-9]+$/;

const VISIBILITIES: Array<{
  value:
    StreamVisibility;
  label: string;
  description: string;
  icon:
    React.ComponentProps<
      typeof MaterialIcons
    >["name"];
}> = [
  {
    value:
      "university",

    label:
      "Universidad",

    description:
      "Disponible para la comunidad universitaria.",

    icon:
      "public",
  },
  {
    value:
      "career",

    label:
      "Carrera",

    description:
      "Visible solamente para una carrera.",

    icon:
      "school",
  },
  {
    value:
      "private",

    label:
      "Privado",

    description:
      "Requiere un código de acceso.",

    icon:
      "lock",
  },
];

export default function CreateStreamScreen() {
  const router =
    useRouter();

  const {
    theme,
  } = useAppTheme();

  const currentUserId =
    String(
      useAuthStore(
        (state) =>
          state.userId
      ) ?? ""
    );

  const feed =
    useStreamsFeed(
      "mine",
      currentUserId
    );

  const [
    title,
    setTitle,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    visibility,
    setVisibility,
  ] =
    useState<StreamVisibility>(
      "university"
    );

  const [
    careerId,
    setCareerId,
  ] = useState("");

  const [
    accessCode,
    setAccessCode,
  ] = useState("");

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState<string | null>(
      null
    );

  const titleError =
    title.trim().length < 10
      ? "El título debe tener al menos 10 caracteres."
      : "";

  const descriptionError =
    description.trim().length <
    20
      ? "La descripción debe tener al menos 20 caracteres."
      : "";

  const codeError =
    visibility !== "private"
      ? ""
      : accessCode.length < 6
        ? "El código debe tener al menos 6 caracteres."
        : accessCode.length >
            12
          ? "El código puede tener como máximo 12 caracteres."
          : !CODE_REGEXP.test(
                accessCode
              )
            ? "El código solo puede contener letras y números."
            : "";

  const careerError =
    visibility === "career" &&
    !careerId.trim()
      ? "Selecciona o escribe el identificador de la carrera."
      : "";

  const valid =
    useMemo(
      () =>
        !titleError &&
        !descriptionError &&
        !codeError &&
        !careerError,
      [
        titleError,
        descriptionError,
        codeError,
        careerError,
      ]
    );

  const submit =
    async () => {
      if (!valid) {
        setErrorMessage(
          titleError ||
            descriptionError ||
            codeError ||
            careerError
        );

        return;
      }

      try {
        setErrorMessage(null);

        const result =
          await feed.create({
            title:
              title.trim(),

            description:
              description.trim(),

            visibility,

            careerIds:
              visibility ===
                "career"
                ? [
                    careerId.trim(),
                  ]
                : undefined,

            accessCode:
              visibility ===
                "private"
                ? accessCode.trim()
                : undefined,
          });

        router.replace({
          pathname:
            "/(stream)/[streamId]" as any,

          params: {
            streamId:
              result.stream._id,

            title:
              result.stream.title,

            visibility:
              result.stream
                .visibility,

            isStreamer:
              "true",

            accessCode:
              result.accessCode ||
              accessCode,
          },
        });
      } catch (
        error: any
      ) {
        setErrorMessage(
          error?.message ||
            "No se pudo crear el stream."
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
          minHeight: 58,

          flexDirection:
            "row",

          alignItems:
            "center",

          gap:
            theme.spacing.md,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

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
            size={25}
            color={
              theme.colors.icon
                .primary
            }
          />
        </Pressable>

        <AppText variant="h3">
          Nuevo stream
        </AppText>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          gap:
            theme.spacing.lg,

          padding:
            theme.spacing
              .screenPaddingHorizontal,

          paddingBottom:
            theme.spacing.x4l,
        }}
      >
        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <AppText variant="labelMd">
            Título
          </AppText>

          <TextInput
            value={title}
            onChangeText={
              setTitle
            }
            placeholder="Ej. Introducción al Derecho Penal"
            placeholderTextColor={
              theme.colors.text
                .muted
            }
            maxLength={150}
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

          <AppText
            variant="captionMd"
            color={
              title &&
              titleError
                ? undefined
                : "secondary"
            }
            style={
              title &&
              titleError
                ? {
                    color:
                      theme.colors
                        .feedback
                        .error,
                  }
                : undefined
            }
          >
            {titleError ||
              `${title.trim().length} caracteres`}
          </AppText>
        </View>

        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <AppText variant="labelMd">
            Descripción
          </AppText>

          <TextInput
            value={
              description
            }
            onChangeText={
              setDescription
            }
            placeholder="Describe el tema y objetivo de la transmisión."
            placeholderTextColor={
              theme.colors.text
                .muted
            }
            multiline
            maxLength={1000}
            textAlignVertical="top"
            style={{
              minHeight: 120,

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

        <View
          style={{
            gap:
              theme.spacing.sm,
          }}
        >
          <AppText variant="h3">
            Visibilidad
          </AppText>

          {VISIBILITIES.map(
            (option) => {
              const selected =
                visibility ===
                option.value;

              return (
                <Pressable
                  key={
                    option.value
                  }
                  onPress={() => {
                    setVisibility(
                      option.value
                    );

                    if (
                      option.value !==
                      "career"
                    ) {
                      setCareerId(
                        ""
                      );
                    }

                    if (
                      option.value !==
                      "private"
                    ) {
                      setAccessCode(
                        ""
                      );
                    }
                  }}
                  style={{
                    flexDirection:
                      "row",

                    alignItems:
                      "center",

                    gap:
                      theme.spacing.md,

                    padding:
                      theme.spacing.md,

                    borderWidth:
                      selected
                        ? 2
                        : 1,

                    borderColor:
                      selected
                        ? theme.colors
                            .brand
                            .primary
                        : theme.colors
                            .border
                            .default,

                    borderRadius:
                      theme.radius.md,

                    backgroundColor:
                      theme.colors
                        .surface.card,
                  }}
                >
                  <MaterialIcons
                    name={
                      option.icon
                    }
                    size={24}
                    color={
                      selected
                        ? theme.colors
                            .brand
                            .primary
                        : theme.colors
                            .icon
                            .secondary
                    }
                  />

                  <View
                    style={{
                      flex: 1,
                    }}
                  >
                    <AppText variant="labelMd">
                      {
                        option.label
                      }
                    </AppText>

                    <AppText
                      variant="bodySm"
                      color="secondary"
                    >
                      {
                        option.description
                      }
                    </AppText>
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
                        ? theme.colors
                            .brand
                            .primary
                        : theme.colors
                            .icon
                            .secondary
                    }
                  />
                </Pressable>
              );
            }
          )}
        </View>

        {visibility ===
        "career" ? (
          <View
            style={{
              gap:
                theme.spacing.sm,
            }}
          >
            <AppText variant="labelMd">
              Carrera
            </AppText>

            <TextInput
              value={
                careerId
              }
              onChangeText={
                setCareerId
              }
              placeholder="ID de la carrera"
              placeholderTextColor={
                theme.colors.text
                  .muted
              }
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

            <AppText
              variant="captionMd"
              color="secondary"
            >
              Después conectaremos aquí el selector visual de carreras existente.
            </AppText>
          </View>
        ) : null}

        {visibility ===
        "private" ? (
          <View
            style={{
              gap:
                theme.spacing.sm,
            }}
          >
            <AppText variant="labelMd">
              Código de acceso
            </AppText>

            <TextInput
              value={
                accessCode
              }
              onChangeText={(
                value
              ) => {
                setAccessCode(
                  value.replace(
                    /\s/g,
                    ""
                  )
                );
              }}
              placeholder="6 a 12 letras o números"
              placeholderTextColor={
                theme.colors.text
                  .muted
              }
              autoCapitalize="characters"
              maxLength={12}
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
        ) : null}

        {errorMessage ? (
          <AppText
            variant="bodySm"
            style={{
              color:
                theme.colors
                  .feedback.error,
            }}
          >
            {errorMessage}
          </AppText>
        ) : null}

        <Pressable
          disabled={
            !valid ||
            feed.creating
          }
          onPress={() => {
            void submit();
          }}
          style={{
            minHeight: 50,

            alignItems:
              "center",

            justifyContent:
              "center",

            borderRadius:
              theme.radius.md,

            backgroundColor:
              theme.colors.brand
                .primary,

            opacity:
              !valid ||
              feed.creating
                ? 0.5
                : 1,
          }}
        >
          <AppText
            variant="labelMd"
            style={{
              color:
                theme.colors.text
                  .inverse,
            }}
          >
            {feed.creating
              ? "Creando..."
              : "Iniciar stream"}
          </AppText>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
