import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import Svg, {
  Path,
} from "react-native-svg";

import {
  captureRef,
} from "react-native-view-shot";

import {
  MaterialIcons,
} from "@expo/vector-icons";

import type {
  SelectedMessageFile,
} from "../../../../../types/message";

type Stroke = {
  id: string;
  path: string;

  color: string;
  width: number;
};

export type ImagePainterHandle = {
  undo: () => void;
  clear: () => void;

  exportImage:
    () => Promise<SelectedMessageFile>;
};

type ImagePainterProps = {
  uri: string;

  width: number;
  height: number;

  sourceWidth: number;
  sourceHeight: number;
};

const COLORS = [
  "#ef4444",
  "#2563eb",
  "#111827",
  "#ffffff",
];

const ImagePainter =
  forwardRef<
    ImagePainterHandle,
    ImagePainterProps
  >(
    (
      {
        uri,
        width,
        height,
        sourceWidth,
        sourceHeight,
      },
      ref
    ) => {
      const captureViewRef =
        useRef<View | null>(
          null
        );

      const activeStrokeId =
        useRef<string | null>(
          null
        );

      const [
        strokes,
        setStrokes,
      ] = useState<
        Stroke[]
      >([]);

      const [
        color,
        setColor,
      ] = useState(
        COLORS[0]
      );

      const [
        brushWidth,
        setBrushWidth,
      ] = useState(5);

      const responder =
        useMemo(
          () =>
            PanResponder.create({
              onStartShouldSetPanResponder:
                () => true,

              onMoveShouldSetPanResponder:
                () => true,

              onPanResponderGrant:
                (event) => {
                  const {
                    locationX,
                    locationY,
                  } =
                    event.nativeEvent;

                  const id =
                    `stroke-${Date.now()}-${Math.random()}`;

                  activeStrokeId.current =
                    id;

                  setStrokes(
                    (current) => [
                      ...current,

                      {
                        id,

                        path:
                          `M ${locationX} ${locationY}`,

                        color,

                        width:
                          brushWidth,
                      },
                    ]
                  );
                },

              onPanResponderMove:
                (event) => {
                  const id =
                    activeStrokeId.current;

                  if (!id) {
                    return;
                  }

                  const {
                    locationX,
                    locationY,
                  } =
                    event.nativeEvent;

                  setStrokes(
                    (current) =>
                      current.map(
                        (
                          stroke
                        ) =>
                          stroke.id ===
                          id
                            ? {
                                ...stroke,

                                path:
                                  `${stroke.path} L ${locationX} ${locationY}`,
                              }
                            : stroke
                      )
                  );
                },

              onPanResponderRelease:
                () => {
                  activeStrokeId.current =
                    null;
                },

              onPanResponderTerminate:
                () => {
                  activeStrokeId.current =
                    null;
                },
            }),
          [
            color,
            brushWidth,
          ]
        );

      useImperativeHandle(
        ref,
        () => ({
          undo: () => {
            setStrokes(
              (current) =>
                current.slice(
                  0,
                  -1
                )
            );
          },

          clear: () => {
            setStrokes([]);
          },

          exportImage:
            async () => {
              if (
                !captureViewRef.current
              ) {
                throw new Error(
                  "No se pudo preparar la imagen."
                );
              }

              const maxDimension =
                2048;

              const scale =
                Math.min(
                  1,

                  maxDimension /
                    Math.max(
                      sourceWidth,
                      sourceHeight
                    )
                );

              const outputWidth =
                Math.max(
                  1,

                  Math.round(
                    sourceWidth *
                      scale
                  )
                );

              const outputHeight =
                Math.max(
                  1,

                  Math.round(
                    sourceHeight *
                      scale
                  )
                );

              const outputUri =
                await captureRef(
                  captureViewRef.current,
                  {
                    format:
                      "jpg",

                    quality:
                      0.92,

                    result:
                      "tmpfile",

                    width:
                      outputWidth,

                    height:
                      outputHeight,
                  }
                );

              return {
                uri:
                  outputUri,

                name:
                  `image-edited-${Date.now()}.jpg`,

                type:
                  "image/jpeg",
              };
            },
        }),
        [
          sourceWidth,
          sourceHeight,
        ]
      );

      return (
        <View
          style={{
            alignItems:
              "center",

            gap: 14,
          }}
        >
          <View
            ref={
              captureViewRef
            }
            collapsable={false}
            style={{
              width,
              height,

              overflow:
                "hidden",

              backgroundColor:
                "#000000",
            }}
          >
            <Image
              source={{
                uri,
              }}
              resizeMode="stretch"
              style={
                StyleSheet.absoluteFill
              }
            />

            <Svg
              {...responder.panHandlers}
              width={width}
              height={height}
              style={
                StyleSheet.absoluteFill
              }
            >
              {strokes.map(
                (stroke) => (
                  <Path
                    key={
                      stroke.id
                    }
                    d={
                      stroke.path
                    }
                    fill="none"
                    stroke={
                      stroke.color
                    }
                    strokeWidth={
                      stroke.width
                    }
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )
              )}
            </Svg>
          </View>

          <View
            style={
              styles.toolbar
            }
          >
            {COLORS.map(
              (item) => (
                <Pressable
                  key={item}
                  onPress={() => {
                    setColor(
                      item
                    );
                  }}
                  style={{
                    width: 32,
                    height: 32,

                    borderRadius:
                      16,

                    backgroundColor:
                      item,

                    borderWidth:
                      color ===
                      item
                        ? 3
                        : 1,

                    borderColor:
                      color ===
                      item
                        ? "#22c55e"
                        : "#6b7280",
                  }}
                />
              )
            )}

            <Pressable
              onPress={() => {
                setBrushWidth(
                  (current) =>
                    current === 5
                      ? 10
                      : current ===
                          10
                        ? 16
                        : 5
                );
              }}
              style={
                styles.toolButton
              }
            >
              <View
                style={{
                  width:
                    brushWidth,

                  height:
                    brushWidth,

                  maxWidth: 18,
                  maxHeight: 18,

                  borderRadius:
                    20,

                  backgroundColor:
                    color,
                }}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                setStrokes(
                  (current) =>
                    current.slice(
                      0,
                      -1
                    )
                );
              }}
              style={
                styles.toolButton
              }
            >
              <MaterialIcons
                name="undo"
                size={22}
                color="#ffffff"
              />
            </Pressable>

            <Pressable
              onPress={() => {
                setStrokes([]);
              }}
              style={
                styles.toolButton
              }
            >
              <MaterialIcons
                name="delete-sweep"
                size={22}
                color="#ffffff"
              />
            </Pressable>
          </View>
        </View>
      );
    }
  );

ImagePainter.displayName =
  "ImagePainter";

export default ImagePainter;

const styles =
  StyleSheet.create({
    toolbar: {
      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      flexWrap:
        "wrap",

      gap: 12,
    },

    toolButton: {
      width: 40,
      height: 40,

      alignItems:
        "center",

      justifyContent:
        "center",

      borderRadius:
        20,

      backgroundColor:
        "#374151",
    },
  });
