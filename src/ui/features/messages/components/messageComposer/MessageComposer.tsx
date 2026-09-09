import React, {
  useState,
} from "react";

import {
  Pressable,
  TextInput,
  View,
} from "react-native";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import type {
  SelectedMessageFile,
} from "../../../../../types/message";

import {
  useAppTheme,
} from "../../../../../theme/useAppTheme";

import {
  AppIconButton,
  AppText,
} from "../../../../shared/atoms";


import {useMessageAttachmentPicker} from "../../hooks/useMessageAttachmentPicker"

import AttachmentPickerSheet from "./AttachmentPickerSheet";

import SelectedAttachmentPreview from "./SelectedAttachmentPreview";

import MessageImageEditor from "../messageImageEditor/MessageImageEditor";

type MessageComposerProps = {
  submitting?: boolean;

  onSendText: (
    content: string
  ) => Promise<void>;

  onSendFile: (
    content: string,
    file:
      SelectedMessageFile
  ) => Promise<void>;
};

export default function MessageComposer({
  submitting = false,

  onSendText,
  onSendFile,
}: MessageComposerProps) {
  const {
    theme,
  } = useAppTheme();

  const insets =
    useSafeAreaInsets();

  const [
    content,
    setContent,
  ] = useState("");

  const [
    attachmentMenuVisible,
    setAttachmentMenuVisible,
  ] = useState(false);

  const attachment =
    useMessageAttachmentPicker();

  const canSend =
    Boolean(
      content.trim() ||
      attachment.file
    ) &&
    !submitting;

  const send =
    async () => {
      if (!canSend) {
        return;
      }

      const normalized =
        content.trim();

      try {
        attachment.clearError();

        if (
          attachment.file
        ) {
          await onSendFile(
            normalized,
            attachment.file
          );
        } else {
          await onSendText(
            normalized
          );
        }

        setContent("");
        attachment.clearFile();
      } catch (
        error: any
      ) {
        console.error(
          "[MESSAGE_COMPOSER]",
          error
        );
      }
    };

  const runAttachmentAction =
    async (
      action:
        () => Promise<void>
    ) => {
      setAttachmentMenuVisible(
        false
      );

      await action();
    };

  return (
    <>
      <View
        style={{
          gap:
            theme.spacing.sm,

          paddingHorizontal:
            theme.spacing
              .screenPaddingHorizontal,

          paddingTop:
            theme.spacing.sm,

          paddingBottom:
            Math.max(
              insets.bottom,
              theme.spacing.sm
            ),

          borderTopWidth: 1,

          borderTopColor:
            theme.colors.divider,

          backgroundColor:
            theme.colors.surface
              .card,
        }}
      >
        {attachment.file ? (
          <SelectedAttachmentPreview
            file={
              attachment.file
            }
            disabled={
              submitting
            }
            onRemove={
              attachment.clearFile
            }
          />
        ) : null}

        {attachment.errorMessage ? (
          <AppText
            variant="captionMd"
            style={{
              color:
                theme.colors
                  .feedback.error,
            }}
          >
            {
              attachment.errorMessage
            }
          </AppText>
        ) : null}

        <View
          style={{
            flexDirection:
              "row",

            alignItems:
              "flex-end",

            gap:
              theme.spacing.sm,
          }}
        >
          <AppIconButton
            iconName="attach-file"
            accessibilityLabel="Adjuntar archivo o fotografía"
            disabled={
              submitting
            }
            onPress={() => {
              setAttachmentMenuVisible(
                true
              );
            }}
          />

          <TextInput
            value={content}
            onChangeText={
              setContent
            }
            placeholder="Escribe un mensaje..."
            placeholderTextColor={
              theme.colors.text
                .muted
            }
            editable={
              !submitting
            }
            multiline
            maxLength={4000}
            returnKeyType="send"
            submitBehavior="submit"
            blurOnSubmit={false}
            onSubmitEditing={() => {
              void send();
            }}
            style={{
              flex: 1,

              minHeight: 46,
              maxHeight: 120,

              paddingHorizontal:
                theme.spacing.md,

              paddingVertical:
                theme.spacing.sm,

              borderWidth: 1,

              borderColor:
                theme.colors.border
                  .default,

              borderRadius:
                theme.radius.lg,

              backgroundColor:
                theme.colors.surface
                  .screen,

              color:
                theme.colors.text
                  .primary,

              fontFamily:
                theme.typography.body
                  .md.fontFamily,

              fontSize:
                theme.typography.body
                  .md.fontSize,

              lineHeight:
                theme.typography.body
                  .md.lineHeight,

              textAlignVertical:
                "center",
            }}
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Enviar mensaje"
            disabled={!canSend}
            hitSlop={8}
            onPress={() => {
              void send();
            }}
            style={({
              pressed,
            }) => ({
              width: 46,
              height: 46,

              alignItems:
                "center",

              justifyContent:
                "center",

              borderRadius: 23,

              backgroundColor:
                canSend
                  ? theme.colors
                      .brand
                      .primary
                  : theme.colors
                      .surface
                      .subtle,

              opacity:
                pressed
                  ? 0.75
                  : 1,
            })}
          >
            <MaterialIcons
              name="send"
              size={22}
              color={
                canSend
                  ? theme.colors
                      .text.inverse
                  : theme.colors
                      .icon.secondary
              }
            />
          </Pressable>
        </View>
      </View>

      <AttachmentPickerSheet
        visible={
          attachmentMenuVisible
        }
        disabled={
          submitting
        }
        onClose={() => {
          setAttachmentMenuVisible(
            false
          );
        }}
        onCamera={() => {
          void runAttachmentAction(
            attachment.takePhoto
          );
        }}
        onGallery={() => {
          void runAttachmentAction(
            attachment.selectImageFromGallery
          );
        }}
        onDocument={() => {
          void runAttachmentAction(
            attachment.selectDocument
          );
        }}
      />
		<MessageImageEditor
  visible={
    Boolean(
      attachment.imageToEdit
    )
  }
  source={
    attachment.imageToEdit
  }
  onCancel={
    attachment.cancelImageEditing
  }
  onApply={
    attachment.applyEditedImage
  }
/>
    </>
  );
}
	

