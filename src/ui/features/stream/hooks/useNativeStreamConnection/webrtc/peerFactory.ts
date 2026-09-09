import {
  RTCPeerConnection,
} from "react-native-webrtc";

import {
  STUN_SERVERS,
} from "../constants";

export type PeerConnectionOptions = {
  iceServers?:
    readonly {
      urls:
        string;
    }[];

  onIce?:
    (
      event:
        any
    ) => void;

  onTrack?:
    (
      event:
        any
    ) => void;

  onConnectionStateChange?:
    (
      peer:
        RTCPeerConnection
    ) => void;
};

export function createPeerConnection(
  options:
    PeerConnectionOptions =
      {}
): RTCPeerConnection {
  const peer =
    new RTCPeerConnection(
      {
        iceServers:
          [
            ...(
              options
                .iceServers ??
              STUN_SERVERS
            ),
          ],
      } as any
    );

  if (
    options.onIce
  ) {
    (
      peer as any
    ).onicecandidate =
      options.onIce;
  }

  if (
    options.onTrack
  ) {
    (
      peer as any
    ).ontrack =
      options.onTrack;
  }

  if (
    options
      .onConnectionStateChange
  ) {
    (
      peer as any
    ).onconnectionstatechange =
      () => {
        options
          .onConnectionStateChange?.(
            peer
          );
      };
  }

  return peer;
}

export function isPeerUsable(
  peer?:
    RTCPeerConnection |
    null
): peer is RTCPeerConnection {
  if (!peer) {
    return false;
  }

  const signalingState =
    (
      peer as any
    ).signalingState;

  const connectionState =
    (
      peer as any
    ).connectionState;

  if (
    signalingState ===
      "closed"
  ) {
    return false;
  }

  if (
    connectionState ===
      "closed" ||
    connectionState ===
      "failed"
  ) {
    return false;
  }

  return true;
}
