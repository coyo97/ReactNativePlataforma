import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";

import {
  PanResponder,
  StyleSheet,
  View,
} from "react-native";

export type CropRect = {
  x: number;
  y: number;

  width: number;
  height: number;
};

export type ImageFrame = {
  x: number;
  y: number;

  width: number;
  height: number;
};

type CropHandle =
  | "move"
  | "n"
  | "s"
  | "e"
  | "w"
  | "ne"
  | "nw"
  | "se"
  | "sw";

type FreeCropBoxProps = {
  frame: ImageFrame;
  crop: CropRect;

  onChange: (
    crop: CropRect
  ) => void;
};

const MIN_SIZE = 54;

const clamp = (
  value: number,
  min: number,
  max: number
): number =>
  Math.min(
    Math.max(value, min),
    max
  );

export default function FreeCropBox({
  frame,
  crop,
  onChange,
}: FreeCropBoxProps) {
  const cropRef =
    useRef(crop);

  const startCropRef =
    useRef(crop);

  useEffect(() => {
    cropRef.current =
      crop;
  }, [crop]);

  const updateCrop =
    useCallback(
      (
        handle:
          CropHandle,

        dx: number,
        dy: number
      ) => {
        const start =
          startCropRef.current;

        const maxWidth =
          frame.width;

        const maxHeight =
          frame.height;

        if (
          handle === "move"
        ) {
          onChange({
            ...start,

            x: clamp(
              start.x + dx,
              0,
              maxWidth -
                start.width
            ),

            y: clamp(
              start.y + dy,
              0,
              maxHeight -
                start.height
            ),
          });

          return;
        }

        let left =
          start.x;

        let top =
          start.y;

        let right =
          start.x +
          start.width;

        let bottom =
          start.y +
          start.height;

        if (
          handle.includes("w")
        ) {
          left = clamp(
            start.x + dx,
            0,
            right - MIN_SIZE
          );
        }

        if (
          handle.includes("e")
        ) {
          right = clamp(
            start.x +
              start.width +
              dx,
            left + MIN_SIZE,
            maxWidth
          );
        }

        if (
          handle.includes("n")
        ) {
          top = clamp(
            start.y + dy,
            0,
            bottom - MIN_SIZE
          );
        }

        if (
          handle.includes("s")
        ) {
          bottom = clamp(
            start.y +
              start.height +
              dy,
            top + MIN_SIZE,
            maxHeight
          );
        }

        onChange({
          x: left,
          y: top,

          width:
            right - left,

          height:
            bottom - top,
        });
      },
      [
        frame.width,
        frame.height,
        onChange,
      ]
    );

  const responders =
    useMemo(() => {
      const create = (
        handle:
          CropHandle
      ) =>
        PanResponder.create({
          onStartShouldSetPanResponder:
            () => true,

          onMoveShouldSetPanResponder:
            () => true,

          onPanResponderGrant:
            () => {
              startCropRef.current =
                cropRef.current;
            },

          onPanResponderMove:
            (
              _event,
              gesture
            ) => {
              updateCrop(
                handle,
                gesture.dx,
                gesture.dy
              );
            },
        });

      return {
        move:
          create("move"),

        n: create("n"),
        s: create("s"),
        e: create("e"),
        w: create("w"),

        ne: create("ne"),
        nw: create("nw"),
        se: create("se"),
        sw: create("sw"),
      };
    }, [updateCrop]);

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.frame,
        {
          left: frame.x,
          top: frame.y,

          width:
            frame.width,

          height:
            frame.height,
        },
      ]}
    >
      <View
        pointerEvents="none"
        style={[
          styles.shadow,
          {
            left: 0,
            top: 0,
            right: 0,

            height:
              crop.y,
          },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.shadow,
          {
            left: 0,

            top:
              crop.y +
              crop.height,

            right: 0,
            bottom: 0,
          },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.shadow,
          {
            left: 0,
            top: crop.y,

            width:
              crop.x,

            height:
              crop.height,
          },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.shadow,
          {
            left:
              crop.x +
              crop.width,

            top: crop.y,
            right: 0,

            height:
              crop.height,
          },
        ]}
      />

      <View
        style={[
          styles.cropBox,
          {
            left: crop.x,
            top: crop.y,

            width:
              crop.width,

            height:
              crop.height,
          },
        ]}
      >
        <View
          {...responders.move
            .panHandlers}
          style={
            StyleSheet.absoluteFill
          }
        />

        <View
          pointerEvents="none"
          style={[
            styles.gridVertical,
            {
              left: "33.33%",
            },
          ]}
        />

        <View
          pointerEvents="none"
          style={[
            styles.gridVertical,
            {
              left: "66.66%",
            },
          ]}
        />

        <View
          pointerEvents="none"
          style={[
            styles.gridHorizontal,
            {
              top: "33.33%",
            },
          ]}
        />

        <View
          pointerEvents="none"
          style={[
            styles.gridHorizontal,
            {
              top: "66.66%",
            },
          ]}
        />

        <View
          {...responders.n
            .panHandlers}
          style={[
            styles.horizontalHandle,
            styles.north,
          ]}
        />

        <View
          {...responders.s
            .panHandlers}
          style={[
            styles.horizontalHandle,
            styles.south,
          ]}
        />

        <View
          {...responders.w
            .panHandlers}
          style={[
            styles.verticalHandle,
            styles.west,
          ]}
        />

        <View
          {...responders.e
            .panHandlers}
          style={[
            styles.verticalHandle,
            styles.east,
          ]}
        />

        <View
          {...responders.nw
            .panHandlers}
          style={[
            styles.cornerHandle,
            styles.northWest,
          ]}
        />

        <View
          {...responders.ne
            .panHandlers}
          style={[
            styles.cornerHandle,
            styles.northEast,
          ]}
        />

        <View
          {...responders.sw
            .panHandlers}
          style={[
            styles.cornerHandle,
            styles.southWest,
          ]}
        />

        <View
          {...responders.se
            .panHandlers}
          style={[
            styles.cornerHandle,
            styles.southEast,
          ]}
        />
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    frame: {
      position:
        "absolute",
    },

    shadow: {
      position:
        "absolute",

      backgroundColor:
        "rgba(0,0,0,0.62)",
    },

    cropBox: {
      position:
        "absolute",

      borderWidth: 2,
      borderColor:
        "#ffffff",
    },

    gridVertical: {
      position:
        "absolute",

      top: 0,
      bottom: 0,

      width:
        StyleSheet.hairlineWidth,

      backgroundColor:
        "rgba(255,255,255,0.55)",
    },

    gridHorizontal: {
      position:
        "absolute",

      left: 0,
      right: 0,

      height:
        StyleSheet.hairlineWidth,

      backgroundColor:
        "rgba(255,255,255,0.55)",
    },

    cornerHandle: {
      position:
        "absolute",

      zIndex: 10,

      width: 24,
      height: 24,

      borderRadius: 12,

      borderWidth: 2,
      borderColor:
        "#111111",

      backgroundColor:
        "#ffffff",
    },

    horizontalHandle: {
      position:
        "absolute",

      zIndex: 10,

      width: 42,
      height: 12,

      marginLeft: -21,

      borderRadius: 6,

      borderWidth: 1,
      borderColor:
        "#111111",

      backgroundColor:
        "#ffffff",
    },

    verticalHandle: {
      position:
        "absolute",

      zIndex: 10,

      width: 12,
      height: 42,

      marginTop: -21,

      borderRadius: 6,

      borderWidth: 1,
      borderColor:
        "#111111",

      backgroundColor:
        "#ffffff",
    },

    north: {
      top: -6,
      left: "50%",
    },

    south: {
      bottom: -6,
      left: "50%",
    },

    west: {
      left: -6,
      top: "50%",
    },

    east: {
      right: -6,
      top: "50%",
    },

    northWest: {
      left: -12,
      top: -12,
    },

    northEast: {
      right: -12,
      top: -12,
    },

    southWest: {
      left: -12,
      bottom: -12,
    },

    southEast: {
      right: -12,
      bottom: -12,
    },
  });
