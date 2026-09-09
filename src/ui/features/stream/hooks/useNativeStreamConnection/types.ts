import type {
  MediaStream,
  RTCPeerConnection,
} from "react-native-webrtc";

export type SessionDescriptionLike = {
  type:
    string;

  sdp?:
    string;
};

export type IceCandidateLike = {
  candidate?:
    string;

  sdpMid?:
    string | null;

  sdpMLineIndex?:
    number | null;

  usernameFragment?:
    string | null;

  toJSON?:
    () => any;
};

export interface OfferPayload {
  streamId?:
    string;

  offer:
    SessionDescriptionLike;

  from:
    string;

  to?:
    string;
}

export interface AnswerPayload {
  streamId?:
    string;

  answer:
    SessionDescriptionLike;

  from?:
    string;

  to?:
    string;
}

export interface IcePayload {
  streamId?:
    string;

  candidate:
    IceCandidateLike;

  from:
    string;

  to?:
    string;
}

export interface StreamViewer {
  _id:
    string;

  username:
    string;

  socketId?:
    string;
}

export type ConnectionStatus =
  | "idle"
  | "joining"
  | "connected"
  | "ended"
  | "kicked"
  | "error";

export interface UseNativeStreamConnectionParams {
  enabled:
    boolean;

  streamId:
    string;

  isStreamer:
    boolean;

  accessCode?:
    string;

  onStreamEnd?:
    () => void;
}

export interface PeerStore {
  /*
   * Equivalente al publisher
   * de la implementación web.
   */
  publisher?:
    RTCPeerConnection;

  screenPublisher?:
    RTCPeerConnection;

  /*
   * HOST -> cada viewer.
   */
  perViewer:
    Record<
      string,
      RTCPeerConnection
    >;

  /*
   * VIEWER -> host.
   */
  perStreamer:
    Record<
      string,
      RTCPeerConnection
    >;

  /*
   * Pantalla de cada viewer
   * recibida por el host.
   */
  perViewerScreen:
    Record<
      string,
      RTCPeerConnection
    >;

  /*
   * Pantallas recibidas,
   * indexadas por socket origen.
   */
  viewerScreens:
    Record<
      string,
      MediaStream
    >;
}
