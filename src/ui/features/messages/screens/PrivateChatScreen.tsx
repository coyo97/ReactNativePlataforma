import React, {
  useMemo,
} from "react";

import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  View,
} from "react-native";

import {
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import getEnvVariables from "../../../../config/configEnvs";

import {
  useAuthStore,
} from "../../../../utils/auth/session";

import {
  getMessageSenderId,
} from "../../../../types/message";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
  AppIconButton,
  AppText,
  Loader,
} from "../../../shared/atoms";

import {
  EmptyState,
  ErrorState,
} from "../../../shared/molecules";

import MessageBubble from "../components/messageBubble/MessageBubble";

import MessageComposer from "../components/messageComposer/MessageComposer";

import MessageImageViewer from "../components/messageImageViewer/MessageImageViewer";

import {
  useConversations,
} from "../hooks/useConversations";

import {
  usePrivateMessages,
} from "../hooks/usePrivateMessages";

import {
  useMessageImageViewer,
} from "../hooks/useMessageImageViewer";

export default function PrivateChatScreen() {
  const router =
    useRouter();

  const params =
    useLocalSearchParams<{
      peerId?: string;
      username?: string;
    }>();

  const { theme } =
    useAppTheme();

  const insets =
    useSafeAreaInsets();

  const imageViewer =
    useMessageImageViewer();

  const {
    HOST,
  } = getEnvVariables();

  const currentUserId =
    useAuthStore(
      (state) =>
        state.userId
    );

  const peerId =
    typeof params.peerId ===
    "string"
      ? params.peerId
      : "";

  const username =
    typeof params.username ===
    "string"
      ? params.username
      : "Usuario";

  const conversationsFeed =
    useConversations(
      currentUserId,
      peerId
    );

  const messagesFeed =
    usePrivateMessages(
      peerId,
      currentUserId
    );

  const displayedMessages =
    useMemo(
      () =>
        [
          ...messagesFeed
            .messages,
        ].reverse(),

      [
        messagesFeed
          .messages,
      ]
    );

  if (!peerId) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          backgroundColor:
            theme.colors
              .surface
              .screen,
        }}
      >
        <ErrorState
          title="Conversación no disponible"
          message="No se recibió el usuario de la conversación."
        />
      </View>
    );
  }

  const online =
    conversationsFeed.onlineIds.has(
      peerId
    );

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,
      }}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : "height"
      }
      keyboardVerticalOffset={
        Platform.OS === "ios"
          ? insets.top
          : 0
      }
    >
      <View
        style={{
          flex: 1,

          backgroundColor:
            theme.colors
              .surface
              .screen,
        }}
      >
        <View
          style={{
            flexDirection:
              "row",

            alignItems:
              "center",

            gap:
              theme.spacing.md,

            paddingHorizontal:
              theme.spacing
                .screenPaddingHorizontal,

            paddingVertical:
              theme.spacing.md,

            borderBottomWidth:
              1,

            borderBottomColor:
              theme.colors
                .divider,

            backgroundColor:
              theme.colors
                .surface
                .card,
          }}
        >
          <AppIconButton
            iconName="arrow-back"
            accessibilityLabel="Volver a conversaciones"
            onPress={() => {
              router.back();
            }}
          />

          <View
            style={{
              flex: 1,

              gap:
                theme.spacing.xs,
            }}
          >
            <AppText variant="h3">
              {username}
            </AppText>

            <AppText
              variant="captionMd"
              style={{
                color:
                  online
                    ? theme
                        .colors
                        .feedback
                        .success
                    : theme
                        .colors
                        .text
                        .secondary,
              }}
            >
              {online
                ? "En línea"
                : "Desconectado"}
            </AppText>
          </View>
        </View>

        <View
          style={{
            flex: 1,
          }}
        >
          {messagesFeed.isLoading &&
          !messagesFeed.messages
            .length ? (
            <View
              style={{
                flex: 1,

                justifyContent:
                  "center",
              }}
            >
              <Loader label="Cargando mensajes..." />
            </View>
          ) : messagesFeed.isError &&
            !messagesFeed.messages
              .length ? (
            <View
              style={{
                flex: 1,

                justifyContent:
                  "center",

                paddingHorizontal:
                  theme.spacing
                    .screenPaddingHorizontal,
              }}
            >
              <ErrorState
                title="No se pudieron cargar los mensajes"
                message={
                  (
                    messagesFeed.error as any
                  )?.message ||
                  "No fue posible cargar la conversación."
                }
                onRetry={
                  messagesFeed.refresh
                }
              />
            </View>
          ) : (
            <FlatList
              style={{
                flex: 1,
              }}
              inverted
              data={
                displayedMessages
              }
              keyExtractor={(
                message
              ) =>
                message.clientId ||
                message._id
              }
              showsVerticalScrollIndicator={
                false
              }
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={
                Platform.OS ===
                "ios"
                  ? "interactive"
                  : "on-drag"
              }
              contentContainerStyle={{
                flexGrow: 1,

                paddingVertical:
                  theme.spacing.md,
              }}
              onEndReachedThreshold={
                0.4
              }
              onEndReached={() => {
                messagesFeed.loadMore();
              }}
              ListEmptyComponent={
                <EmptyState
                  title="Inicia la conversación"
                  description={`Envía un mensaje a ${username}.`}
                  iconName="chat-bubble-outline"
                />
              }
              ListFooterComponent={
                messagesFeed
                  .isLoadingMore ? (
                  <Loader label="Cargando mensajes anteriores..." />
                ) : null
              }
              renderItem={({
                item,
              }) => {
                const own =
                  getMessageSenderId(
                    item
                  ) ===
                  currentUserId;

                return (
                  <MessageBubble
                    message={
                      item
                    }
                    own={
                      own
                    }
                    baseUrl={
                      HOST
                    }
                    deleting={
                      messagesFeed
                        .deletingMessageId ===
                      item._id
                    }
                    onOpenImage={
                      imageViewer
                        .openImage
                    }
                    onDelete={
                      own &&
                      item.status !==
                        "sending"
                        ? () => {
                            Alert.alert(
                              "Eliminar mensaje",

                              "¿Deseas eliminar este mensaje?",

                              [
                                {
                                  text:
                                    "Cancelar",

                                  style:
                                    "cancel",
                                },

                                {
                                  text:
                                    "Eliminar",

                                  style:
                                    "destructive",

                                  onPress:
                                    () => {
                                      void messagesFeed.removeMessage(
                                        item._id
                                      );
                                    },
                                },
                              ]
                            );
                          }
                        : undefined
                    }
                  />
                );
              }}
            />
          )}
        </View>

        <MessageComposer
          submitting={
            messagesFeed
              .sendingFile
          }
          onSendText={
            messagesFeed
              .sendText
          }
          onSendFile={
            messagesFeed
              .sendFile
          }
        />

        <MessageImageViewer
          visible={
            imageViewer.visible
          }
          uri={
            imageViewer.imageUri
          }
          title={
            username
          }
          onClose={
            imageViewer.closeImage
          }
        />
      </View>
    </KeyboardAvoidingView>
  );
}
