import React, {
  useState,
} from "react";

import {
  FlatList,
  Pressable,
  TextInput,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  StreamChatMessage,
} from "../hooks/useStreamChat";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppText,
} from "../../../shared/atoms";

type StreamChatPanelProps = {
  messages:
    StreamChatMessage[];

  currentUserId: string;

  onSend: (
    content: string
  ) => void;
};

export default function StreamChatPanel({
  messages,
  currentUserId,
  onSend,
}: StreamChatPanelProps) {
  const {
    theme,
  } = useAppTheme();

  const [
    content,
    setContent,
  ] = useState("");

  const send = () => {
    const normalized =
      content.trim();

    if (!normalized) {
      return;
    }

    onSend(
      normalized
    );

    setContent("");
  };

  return (
    <View
      style={{
        flex: 1,
        minHeight: 0,

        overflow:
          "hidden",

        borderWidth: 1,

        borderColor:
          theme.colors
            .border
            .default,

        borderRadius:
          theme.radius.lg,

        backgroundColor:
          theme.colors
            .surface
            .card,
      }}
    >
      <View
        style={{
          padding:
            theme.spacing.md,

          borderBottomWidth:
            1,

          borderBottomColor:
            theme.colors
              .divider,
        }}
      >
        <AppText variant="h3">
          Chat en directo
        </AppText>
      </View>

      <FlatList
        style={{
          flex: 1,
        }}
        data={
          messages
        }
        keyExtractor={(
          item,
          index
        ) =>
          item._id ||
          item.clientId ||
          `${item.timestamp}-${index}`
        }
        showsVerticalScrollIndicator={
          false
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          flexGrow: 1,

          gap:
            theme.spacing.sm,

          padding:
            theme.spacing.md,
        }}
        ListEmptyComponent={
          <View
            style={{
              flex: 1,

              alignItems:
                "center",

              justifyContent:
                "center",

              padding:
                theme.spacing.lg,
            }}
          >
            <AppText
              variant="bodySm"
              style={{
                color:
                  theme.colors
                    .text
                    .secondary,

                textAlign:
                  "center",
              }}
            >
              Todavía no hay mensajes en el chat.
            </AppText>
          </View>
        }
        renderItem={({
          item,
        }) => {
          const own =
            item.senderId ===
              currentUserId ||
            item.fromUserId ===
              currentUserId;

          return (
            <View
              style={{
                alignItems:
                  own
                    ? "flex-end"
                    : "flex-start",
              }}
            >
              <View
                style={{
                  maxWidth:
                    "85%",

                  gap:
                    theme.spacing.xs,

                  padding:
                    theme.spacing.sm,

                  borderRadius:
                    theme.radius.md,

                  backgroundColor:
                    own
                      ? theme.colors
                          .brand
                          .primary
                      : theme.colors
                          .surface
                          .subtle,
                }}
              >
                {!own ? (
                  <AppText
                    variant="captionMd"
                    style={{
                      fontWeight:
                        "700",

                      color:
                        theme.colors
                          .brand
                          .primary,
                    }}
                  >
                    {item.username ||
                      "Usuario"}
                  </AppText>
                ) : null}

                <AppText
                  variant="bodySm"
                  style={{
                    color:
                      own
                        ? theme.colors
                            .text
                            .inverse
                        : theme.colors
                            .text
                            .primary,
                  }}
                >
                  {item.content}
                </AppText>
              </View>
            </View>
          );
        }}
      />

      <View
        style={{
          flexDirection:
            "row",

          alignItems:
            "center",

          gap:
            theme.spacing.sm,

          padding:
            theme.spacing.sm,

          borderTopWidth: 1,

          borderTopColor:
            theme.colors
              .divider,

          backgroundColor:
            theme.colors
              .surface
              .card,
        }}
      >
        <TextInput
          value={
            content
          }
          onChangeText={
            setContent
          }
          placeholder="Escribe en el chat..."
          placeholderTextColor={
            theme.colors
              .text
              .muted
          }
          multiline={false}
          returnKeyType="send"
          enterKeyHint="send"
          submitBehavior="submit"
          onSubmitEditing={() => {
            send();
          }}
          style={{
            flex: 1,

            minHeight: 44,

            paddingHorizontal:
              theme.spacing.md,

            borderWidth: 1,

            borderColor:
              theme.colors
                .border
                .default,

            borderRadius: 22,

            color:
              theme.colors
                .text
                .primary,

            backgroundColor:
              theme.colors
                .surface
                .screen,
          }}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enviar mensaje"
          disabled={
            !content.trim()
          }
          onPress={
            send
          }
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

            backgroundColor:
              theme.colors
                .brand
                .primary,

            opacity:
              !content.trim()
                ? 0.45
                : pressed
                  ? 0.75
                  : 1,
          })}
        >
          <MaterialIcons
            name="send"
            size={21}
            color={
              theme.colors
                .text
                .inverse
            }
          />
        </Pressable>
      </View>
    </View>
  );
}
