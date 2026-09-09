import type {
  MutableRefObject,
} from "react";

import {
  RTCSessionDescription,
  type MediaStream,
} from "react-native-webrtc";

import {
  STUN_SERVERS,
} from "../constants";

import type {
  IceCandidateLike,
  PeerStore,
  SessionDescriptionLike,
} from "../types";

import {
  flushQueuedIce,
} from "../utils/ice";

import {
  resolveTrackEventStream,
} from "../webrtc/mediaAttach";

import {
  createPeerConnection,
  isPeerUsable,
} from "../webrtc/peerFactory";

type Context = {
  isStreamer:
    boolean;

  signaling: {
    onOffer:
      (
        callback:
          (
            payload: {
              offer:
                SessionDescriptionLike;

              from:
                string;
            }
          ) => void
      ) => () => void;

    emitAnswer:
      (
        answer:
          SessionDescriptionLike,

        to:
          string
      ) => void;

    emitIce:
      (
        candidate:
          IceCandidateLike,

        to:
          string
      ) => void;
  };

  storeRef:
    MutableRefObject<
      PeerStore
    >;

  onViewerRemoteStream?:
    (
      stream:
        MediaStream,

      viewerSocketId:
        string
    ) => void;
};

export function setupAcceptViewerCamOffer(
  context:
    Context
): () => void {
  const {
    isStreamer,
    signaling,
    storeRef,
    onViewerRemoteStream,
  } =
    context;

  if (!isStreamer) {
    return () => {};
  }

  const remoteStreams:
    Record<
      string,
      MediaStream
    > =
      {};

  const offOffer =
    signaling.onOffer(
      async ({
        offer,
        from,
      }) => {
        if (
          !from ||
          !offer
        ) {
          return;
        }

        console.log(
          "[STREAM][HOST] offer desde viewer",
          {
            from,
          }
        );

        let peer =
          storeRef
            .current
            .perViewer[
              from
            ];

        if (
          !isPeerUsable(
            peer
          )
        ) {
          peer =
            createPeerConnection({
              iceServers:
                STUN_SERVERS,

              onIce:
                (
                  event
                ) => {
                  if (
                    event
                      ?.candidate
                  ) {
                    signaling.emitIce(
                      event.candidate,
                      from
                    );
                  }
                },

              onTrack:
                (
                  event
                ) => {
                  const remote =
                    resolveTrackEventStream(
                      event,
                      remoteStreams[
                        from
                      ] ??
                      null
                    );

                  if (
                    !remote
                  ) {
                    return;
                  }

                  remoteStreams[
                    from
                  ] =
                    remote;

                  onViewerRemoteStream?.(
                    remote,
                    from
                  );
                },
            });

          storeRef
            .current
            .perViewer[
              from
            ] =
              peer;
        }

        try {
          await peer
            .setRemoteDescription(
              new RTCSessionDescription(
                offer as any
              )
            );

          await flushQueuedIce(
            peer
          );

          const answer =
            await peer
              .createAnswer();

          await peer
            .setLocalDescription(
              answer
            );

          signaling.emitAnswer(
            answer as SessionDescriptionLike,
            from
          );
        } catch (
          error
        ) {
          console.error(
            "[STREAM][HOST] aceptar offer viewer error",
            {
              from,
              error,
            }
          );
        }
      }
    );

  return () => {
    offOffer();
  };
}
