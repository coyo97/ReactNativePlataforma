import type {
  MutableRefObject,
} from "react";

import type {
  MediaStream,
} from "react-native-webrtc";

import {
  stopTracks,
} from "./features/cameraMic";

import type {
  PeerStore,
} from "./types";

import {
  closeAllPeers,
} from "./webrtc/peerStore";

type Params = {
  localStreamRef:
    MutableRefObject<
      MediaStream | null
    >;

  viewerMicRef:
    MutableRefObject<
      MediaStream | null
    >;

  storeRef:
    MutableRefObject<
      PeerStore
    >;

  signaling: {
    leaveStream:
      () => void;
  };

  onStreamEnd?:
    () => void;

  onLocalStreamCleared?:
    () => void;

  onRemoteStreamCleared?:
    () => void;
};

export function createLeaveHandlers(
  params:
    Params
) {
  const {
    localStreamRef,
    viewerMicRef,
    storeRef,
    signaling,
    onStreamEnd,
    onLocalStreamCleared,
    onRemoteStreamCleared,
  } =
    params;

  const stopLocalMedia =
    () => {
      stopTracks(
        localStreamRef.current
      );

      stopTracks(
        viewerMicRef.current
      );

      localStreamRef.current =
        null;

      viewerMicRef.current =
        null;

      closeAllPeers(
        storeRef.current
      );

      onLocalStreamCleared?.();
      onRemoteStreamCleared?.();
    };

  const leaveStream =
    () => {
      stopLocalMedia();

      try {
        signaling.leaveStream();
      } catch (
        error
      ) {
        console.warn(
          "[STREAM] leave emit error",
          error
        );
      }

      onStreamEnd?.();
    };

  return {
    stopLocalMedia,
    leaveStream,
  };
}
