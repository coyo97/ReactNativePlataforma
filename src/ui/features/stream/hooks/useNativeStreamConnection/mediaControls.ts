import type {
  MediaStream,
} from "react-native-webrtc";

import {
  EVENTS,
} from "../../../../../utils/socket/events";

import type {
  Socket,
} from "socket.io-client";

type Params = {
  streamId:
    string;

  socket:
    Socket;

  localStream:
    () =>
      MediaStream |
      null;

  setCamOn:
    (
      enabled:
        boolean
    ) => void;

  setMicOn:
    (
      enabled:
        boolean
    ) => void;
};

export function createMediaControls(
  params:
    Params
) {
  const {
    streamId,
    socket,
    localStream,
    setCamOn,
    setMicOn,
  } =
    params;

  const toggleCamera =
    () => {
      const track =
        localStream()
          ?.getVideoTracks()
          ?.[0];

      if (!track) {
        console.warn(
          "[STREAM] toggleCamera sin video track"
        );

        return;
      }

      track.enabled =
        !track.enabled;

      setCamOn(
        track.enabled
      );

      socket.emit(
        EVENTS.TOGGLE_CAMERA,
        {
          streamId,

          enabled:
            track.enabled,
        }
      );
    };

  const toggleMic =
    () => {
      const track =
        localStream()
          ?.getAudioTracks()
          ?.[0];

      if (!track) {
        console.warn(
          "[STREAM] toggleMic sin audio track"
        );

        return;
      }

      track.enabled =
        !track.enabled;

      setMicOn(
        track.enabled
      );

      socket.emit(
        EVENTS.TOGGLE_MIC,
        {
          streamId,

          enabled:
            track.enabled,
        }
      );
    };

  return {
    toggleCamera,
    toggleMic,
  };
}
