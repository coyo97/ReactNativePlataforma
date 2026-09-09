import React, {
  useMemo,
} from "react";

import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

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
  getMessageSenderName,
} from "../../../../types/message";

import {
  useAppTheme,
} from "../../../../theme/useAppTheme";

import {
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
  useGroupMessages,
} from "../hooks/useGroupMessages";

import {
  useMessageImageViewer,
} from "../hooks/useMessageImageViewer";

export default function GroupChatScreen() {
  const router =
    useRouter();

  const params =
    useLocalSearchParams<{
      groupId?: string;
      groupName?: string;
    }>();

  const { theme } =
    useAppTheme();

  const imageViewer =
    useMessageImageViewer();

  const { HOST } =
    getEnvVariables();

  const currentUserId =
    String(
      useAuthStore(
        (state) =>
          state.userId
      ) ?? ""
    );

  const groupId =
    typeof params.groupId ===
    "string"
      ? params.groupId
      : "";

  const groupName =
    typeof params.groupName ===
    "string"
      ? params.groupName
      : "Grupo";

  const messagesFeed =
    useGroupMessages(
      groupId,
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

  if (!groupId) {
    return (
      <View
        style={{
          flex: 1,

          justifyContent:
            "center",
        }}
      >
        <ErrorState
          title="Grupo no disponible"
          message="No se recibió el identificador del grupo."
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,

        backgroundColor:
          theme.colors
            .surface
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={() => {
            router.back();
          }}
        >
          <MaterialIcons
            name="arrow-back"
            size={24}
            color={
              theme.colors
                .icon
                .primary
            }
          />
        </Pressable>

        <View
          style={{
            flex: 1,
          }}
        >
          <Text
            numberOfLines={1}
            style={{
              color:
                theme.colors
                  .text
                  .primary,

              fontSize: 18,
              fontWeight: "700",
            }}
          >
            {groupName}
          </Text>

          <Text
            style={{
              color:
                theme.colors
                  .text
                  .secondary,

              fontSize: 12,
            }}
          >
            Chat grupal
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Configuración del grupo"
          onPress={() => {
            router.push({
              pathname:
                "/(messages)/group-settings/[groupId]" as any,

              params: {
                groupId,
                groupName,
              },
            });
          }}
        >
          <MaterialIcons
            name="settings"
            size={24}
            color={
              theme.colors
                .icon
                .primary
            }
          />
        </Pressable>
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
          <ErrorState
            title="No se pudieron cargar los mensajes"
            message={
              (
                messagesFeed.error as any
              )?.message ||
              "No fue posible cargar el chat del grupo."
            }
            onRetry={
              messagesFeed.refresh
            }
          />
        ) : (
          <FlatList
            inverted
            style={{
              flex: 1,
            }}
            data={
              displayedMessages
            }
            keyExtractor={(
              message
            ) =>
              message.clientId ||
              message._id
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
            onEndReached={
              messagesFeed
                .loadMore
            }
            ListEmptyComponent={
              <EmptyState
                title="Sin mensajes"
                description="Envía el primer mensaje al grupo."
                iconName="groups"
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
                  senderName={
                    getMessageSenderName(
                      item
                    )
                  }
                  showSenderName
                  onOpenImage={
                    imageViewer
                      .openImage
                  }
                  deleting={
                    messagesFeed
                      .deletingMessageId ===
                    item._id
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
          groupName
        }
        onClose={
          imageViewer.closeImage
        }
      />
    </KeyboardAvoidingView>
  );
}
