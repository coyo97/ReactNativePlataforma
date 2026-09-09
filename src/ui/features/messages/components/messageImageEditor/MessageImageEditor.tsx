import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Image,
  LayoutChangeEvent,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  ImageManipulator,
  SaveFormat,
} from "expo-image-manipulator";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import {
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import type {
  SelectedMessageFile,
} from "../../../../../types/message";

import FreeCropBox, {
  type CropRect,
  type ImageFrame,
} from "./FreeCropBox";

import ImagePainter, {
  type ImagePainterHandle,
} from "./ImagePainter";

type EditorMode =
  | "crop"
  | "paint";

type ImageSize = {
  width: number;
  height: number;
};

type StageSize = {
  width: number;
  height: number;
};

type MessageImageEditorProps = {
  visible: boolean;

  source:
    SelectedMessageFile | null;

  onCancel: () => void;

  onApply: (
    file:
      SelectedMessageFile
  ) => void;
};

function calculateContainFrame(
  stage:
    StageSize,

  image:
    ImageSize
): ImageFrame {
  if (
    !stage.width ||
    !stage.height ||
    !image.width ||
    !image.height
  ) {
    return {
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    };
  }

  const scale =
    Math.min(
      stage.width /
        image.width,

      stage.height /
        image.height
    );

  const width =
    image.width *
    scale;

  const height =
    image.height *
    scale;

  return {
    width,
    height,

    x:
      (
        stage.width -
        width
      ) / 2,

    y:
      (
        stage.height -
        height
      ) / 2,
  };
}

export default function MessageImageEditor({
  visible,
  source,
  onCancel,
  onApply,
}: MessageImageEditorProps) {
  const insets =
    useSafeAreaInsets();

  const painterRef =
    useRef<ImagePainterHandle | null>(
      null
    );

  const [
    mode,
    setMode,
  ] =
    useState<EditorMode>(
      "crop"
    );

  const [
    stage,
    setStage,
  ] =
    useState<StageSize>({
      width: 0,
      height: 0,
    });

  const [
    currentUri,
    setCurrentUri,
  ] = useState("");

  const [
    imageSize,
    setImageSize,
  ] =
    useState<ImageSize>({
      width: 0,
      height: 0,
    });

  const [
    crop,
    setCrop,
  ] =
    useState<CropRect>({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    });

  const [
    processing,
    setProcessing,
  ] = useState(false);

  useEffect(() => {
    if (
      !visible ||
      !source
    ) {
      return;
    }

    setMode("crop");
    setCurrentUri(
      source.uri
    );

    Image.getSize(
      source.uri,

      (
        width,
        height
      ) => {
        setImageSize({
          width,
          height,
        });
      },

      () => {
        setImageSize({
          width: 1,
          height: 1,
        });
      }
    );
  }, [
    visible,
    source,
  ]);

  const imageFrame =
    useMemo(
      () =>
        calculateContainFrame(
          stage,
          imageSize
        ),
      [
        stage,
        imageSize,
      ]
    );

  useEffect(() => {
    if (
      mode !== "crop" ||
      !imageFrame.width ||
      !imageFrame.height
    ) {
      return;
    }

    const horizontalMargin =
      imageFrame.width *
      0.08;

    const verticalMargin =
      imageFrame.height *
      0.08;

    setCrop({
      x:
        horizontalMargin,

      y:
        verticalMargin,

      width:
        imageFrame.width -
        horizontalMargin *
          2,

      height:
        imageFrame.height -
        verticalMargin *
          2,
    });
  }, [
    mode,
    currentUri,
    imageFrame.width,
    imageFrame.height,
  ]);

  const handleStageLayout =
    (
      event:
        LayoutChangeEvent
    ) => {
      const {
        width,
        height,
      } =
        event.nativeEvent.layout;

      setStage({
        width,
        height,
      });
    };

  const applyCrop =
    async () => {
      if (
        !currentUri ||
        !imageFrame.width ||
        !imageFrame.height
      ) {
        return;
      }

      try {
        setProcessing(true);

        const originX =
          Math.round(
            crop.x /
              imageFrame.width *
              imageSize.width
          );

        const originY =
          Math.round(
            crop.y /
              imageFrame.height *
              imageSize.height
          );

        const width =
          Math.max(
            1,

            Math.round(
              crop.width /
                imageFrame.width *
                imageSize.width
            )
          );

        const height =
          Math.max(
            1,

            Math.round(
              crop.height /
                imageFrame.height *
                imageSize.height
            )
          );

        const context =
          ImageManipulator.manipulate(
            currentUri
          );

        context.crop({
          originX,
          originY,
          width,
          height,
        });

        const rendered =
          await context.renderAsync();

        const result =
          await rendered.saveAsync({
            compress:
              0.92,

            format:
              SaveFormat.JPEG,
          });

        setCurrentUri(
          result.uri
        );

        setImageSize({
          width:
            result.width,

          height:
            result.height,
        });

        setMode("paint");
      } finally {
        setProcessing(false);
      }
    };

  const useFullImage =
    () => {
      setMode("paint");
    };

  const finishEditing =
    async () => {
      try {
        setProcessing(true);

        const file =
          await painterRef.current
            ?.exportImage();

        if (file) {
          onApply(file);
        }
      } finally {
        setProcessing(false);
      }
    };

  if (!source) {
    return null;
  }

  const paintStage: StageSize =
    {
      width:
        Math.max(
          1,
          stage.width
        ),

      height:
        Math.max(
          1,
          stage.height -
            74
        ),
    };

  const paintFrame =
    calculateContainFrame(
      paintStage,
      imageSize
    );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={
        onCancel
      }
    >
      <View
        style={[
          styles.container,
          {
            paddingTop:
              insets.top,
          },
        ]}
      >
        <View
          style={
            styles.header
          }
        >
          <Pressable
            onPress={
              onCancel
            }
            style={
              styles.iconButton
            }
          >
            <MaterialIcons
              name="close"
              size={26}
              color="#ffffff"
            />
          </Pressable>

          <Text
            style={
              styles.title
            }
          >
            {mode === "crop"
              ? "Recortar imagen"
              : "Pintar sobre imagen"}
          </Text>

          <View
            style={
              styles.iconButton
            }
          />
        </View>

        <View
          onLayout={
            handleStageLayout
          }
          style={
            styles.stage
          }
        >
          {mode ===
          "crop" ? (
            <>
              <Image
                source={{
                  uri:
                    currentUri,
                }}
                resizeMode="contain"
                style={{
                  position:
                    "absolute",

                  left:
                    imageFrame.x,

                  top:
                    imageFrame.y,

                  width:
                    imageFrame.width,

                  height:
                    imageFrame.height,
                }}
              />

              <FreeCropBox
                frame={
                  imageFrame
                }
                crop={
                  crop
                }
                onChange={
                  setCrop
                }
              />
            </>
          ) : (
            <View
              style={
                styles.paintContainer
              }
            >
              <ImagePainter
                ref={
                  painterRef
                }
                uri={
                  currentUri
                }
                width={
                  paintFrame.width
                }
                height={
                  paintFrame.height
                }
                sourceWidth={
                  imageSize.width
                }
                sourceHeight={
                  imageSize.height
                }
              />
            </View>
          )}

          {processing ? (
            <View
              style={
                styles.processing
              }
            >
              <ActivityIndicator
                size="large"
                color="#ffffff"
              />

              <Text
                style={
                  styles.processingText
                }
              >
                Procesando imagen...
              </Text>
            </View>
          ) : null}
        </View>

        <View
          style={[
            styles.footer,
            {
              paddingBottom:
                Math.max(
                  insets.bottom,
                  12
                ),
            },
          ]}
        >
          {mode ===
          "crop" ? (
            <>
              <Pressable
                disabled={
                  processing
                }
                onPress={
                  useFullImage
                }
                style={
                  styles.secondaryButton
                }
              >
                <Text
                  style={
                    styles.secondaryText
                  }
                >
                  Imagen completa
                </Text>
              </Pressable>

              <Pressable
                disabled={
                  processing
                }
                onPress={() => {
                  void applyCrop();
                }}
                style={
                  styles.primaryButton
                }
              >
                <Text
                  style={
                    styles.primaryText
                  }
                >
                  Recortar y pintar
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable
                disabled={
                  processing
                }
                onPress={() => {
                  setCurrentUri(
                    source.uri
                  );

                  Image.getSize(
                    source.uri,

                    (
                      width,
                      height
                    ) => {
                      setImageSize({
                        width,
                        height,
                      });

                      setMode(
                        "crop"
                      );
                    }
                  );
                }}
                style={
                  styles.secondaryButton
                }
              >
                <Text
                  style={
                    styles.secondaryText
                  }
                >
                  Volver a recortar
                </Text>
              </Pressable>

              <Pressable
                disabled={
                  processing
                }
                onPress={() => {
                  void finishEditing();
                }}
                style={
                  styles.primaryButton
                }
              >
                <Text
                  style={
                    styles.primaryText
                  }
                >
                  Aplicar
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,

      backgroundColor:
        "#050505",
    },

    header: {
      minHeight: 58,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      paddingHorizontal:
        12,

      borderBottomWidth:
        StyleSheet.hairlineWidth,

      borderBottomColor:
        "#333333",
    },

    title: {
      color:
        "#ffffff",

      fontSize: 17,
      fontWeight:
        "700",
    },

    iconButton: {
      width: 44,
      height: 44,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    stage: {
      flex: 1,

      overflow:
        "hidden",

      backgroundColor:
        "#000000",
    },

    paintContainer: {
      flex: 1,

      alignItems:
        "center",

      justifyContent:
        "center",

      paddingHorizontal:
        10,
    },

    processing: {
      ...StyleSheet.absoluteFillObject,

      alignItems:
        "center",

      justifyContent:
        "center",

      gap: 12,

      backgroundColor:
        "rgba(0,0,0,0.72)",
    },

    processingText: {
      color:
        "#ffffff",

      fontWeight:
        "600",
    },

    footer: {
      flexDirection:
        "row",

      gap: 12,

      padding:
        12,

      borderTopWidth:
        StyleSheet.hairlineWidth,

      borderTopColor:
        "#333333",
    },

    primaryButton: {
      flex: 1,

      minHeight: 48,

      alignItems:
        "center",

      justifyContent:
        "center",

      borderRadius:
        12,

      backgroundColor:
        "#2563eb",
    },

    secondaryButton: {
      flex: 1,

      minHeight: 48,

      alignItems:
        "center",

      justifyContent:
        "center",

      borderRadius:
        12,

      borderWidth: 1,
      borderColor:
        "#6b7280",
    },

    primaryText: {
      color:
        "#ffffff",

      fontWeight:
        "700",
    },

    secondaryText: {
      color:
        "#ffffff",

      fontWeight:
        "600",
    },
  });
