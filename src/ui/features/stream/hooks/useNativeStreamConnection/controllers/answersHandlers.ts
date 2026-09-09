import type {
  MutableRefObject,
} from "react";

import {
  RTCSessionDescription,
  type RTCPeerConnection,
} from "react-native-webrtc";

import type {
  IceCandidateLike,
  PeerStore,
  SessionDescriptionLike,
} from "../types";

import {
  flushQueuedIce,
} from "../utils/ice";

type Context = {
  isStreamer:
    boolean;

  signaling: {
    onAnswer:
      (
        callback:
          (
            payload: {
              answer:
                SessionDescriptionLike;

              from?:
                string;
            }
          ) => void
      ) => () => void;

    onScreenAnswer?:
      (
        callback:
          (
            payload: {
              answer:
                SessionDescriptionLike;

              from?:
                string;

              origin?:
                string;
            }
          ) => void
      ) => () => void;
  };

  storeRef:
    MutableRefObject<
      PeerStore
    >;

  /*
   * Pantalla todavía es opcional.
   * La conectaremos cuando repliquemos
   * screen-share web.
   */
  screenPCsRef?:
    MutableRefObject<
      Record<
        string,
        RTCPeerConnection
      >
    >;

  pendingScreenCandidatesRef?:
    MutableRefObject<
      Record<
        string,
        IceCandidateLike[]
      >
    >;

  viewerOutScreenPcRef?:
    MutableRefObject<
      RTCPeerConnection |
      null |
      undefined
    >;

  safeAddIce?:
    (
      peer:
        RTCPeerConnection,

      candidate:
        IceCandidateLike
    ) => Promise<void>;
};

export function setupAnswersHandlers(
  context:
    Context
): () => void {
  const {
    isStreamer,
    signaling,
    storeRef,
    screenPCsRef,
    pendingScreenCandidatesRef,
    viewerOutScreenPcRef,
    safeAddIce,
  } =
    context;

  /*
   * ANSWER normal de cámara/mic.
   */
  const offAnswer =
    signaling.onAnswer(
      async ({
        answer,
        from,
      }) => {
        if (!from) {
          return;
        }

        const peer =
          isStreamer
            ? storeRef
                .current
                .perViewer[
                  from
                ]
            : storeRef
                .current
                .perStreamer[
                  from
                ];

        if (!peer) {
          console.warn(
            "[STREAM][ANSWER] PC no encontrado",
            {
              isStreamer,
              from,
            }
          );

          return;
        }

        try {
          await peer
            .setRemoteDescription(
              new RTCSessionDescription(
                answer as any
              )
            );

          /*
           * Cualquier ICE recibido antes
           * de la answer se aplica ahora.
           */
          await flushQueuedIce(
            peer
          );

          console.log(
            "[STREAM][ANSWER] setRemoteDescription OK",
            {
              role:
                isStreamer
                  ? "host"
                  : "viewer",

              from,
            }
          );
        } catch (
          error
        ) {
          console.warn(
            "[STREAM][ANSWER] setRemoteDescription FAIL",
            {
              from,
              error,
            }
          );
        }
      }
    );

  /*
   * SCREEN SHARE.
   *
   * No hace nada todavía si el
   * coordinador no proporciona refs.
   */
  const offScreenAnswer =
    signaling
      .onScreenAnswer &&
    screenPCsRef
      ? signaling
          .onScreenAnswer(
            async ({
              answer,
              from,
            }) => {
              if (!from) {
                return;
              }

              const hostOutgoingPeer =
                screenPCsRef
                  .current[
                    from
                  ];

              if (
                hostOutgoingPeer &&
                (
                  hostOutgoingPeer as any
                ).signalingState !==
                  "closed"
              ) {
                try {
                  await hostOutgoingPeer
                    .setRemoteDescription(
                      new RTCSessionDescription(
                        answer as any
                      )
                    );

                  const pending =
                    pendingScreenCandidatesRef
                      ?.current[
                        from
                      ] ??
                    [];

                  if (
                    safeAddIce
                  ) {
                    for (
                      const candidate
                      of pending.splice(
                        0
                      )
                    ) {
                      await safeAddIce(
                        hostOutgoingPeer,
                        candidate
                      );
                    }
                  }

                  if (
                    pendingScreenCandidatesRef
                  ) {
                    pendingScreenCandidatesRef
                      .current[
                        from
                      ] =
                        [];
                  }

                  return;
                } catch (
                  error
                ) {
                  console.warn(
                    "[STREAM][SCREEN][ANSWER] host error",
                    error
                  );
                }
              }

              const viewerOutgoingPeer =
                viewerOutScreenPcRef
                  ?.current;

              if (
                viewerOutgoingPeer &&
                (
                  viewerOutgoingPeer as any
                ).signalingState !==
                  "closed"
              ) {
                try {
                  await viewerOutgoingPeer
                    .setRemoteDescription(
                      new RTCSessionDescription(
                        answer as any
                      )
                    );

                  await flushQueuedIce(
                    viewerOutgoingPeer
                  );
                } catch (
                  error
                ) {
                  console.warn(
                    "[STREAM][SCREEN][ANSWER] viewer error",
                    error
                  );
                }
              }
            }
          )
      : () => {};

  return () => {
    offAnswer();
    offScreenAnswer();
  };
}
