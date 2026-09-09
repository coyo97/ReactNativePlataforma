import type {
  MutableRefObject,
} from "react";

import type {
  RTCPeerConnection,
} from "react-native-webrtc";

import type {
  IceCandidateLike,
  PeerStore,
} from "../types";

type Context = {
  isStreamer:
    boolean;

  signaling: {
    onIce:
      (
        callback:
          (
            payload: {
              from:
                string;

              candidate:
                IceCandidateLike;
            }
          ) => void
      ) => () => void;

    onScreenIce?:
      (
        callback:
          (
            payload: {
              from:
                string;

              candidate:
                IceCandidateLike;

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

  safeAddIce:
    (
      peer:
        RTCPeerConnection,

      candidate:
        IceCandidateLike
    ) => Promise<void>;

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
      undefined
    >;

  ownerSocketIdRef?:
    MutableRefObject<
      string |
      undefined
    >;
};

function iceKey(
  from:
    string,

  candidate:
    IceCandidateLike
): string {
  /*
   * Incluyo FROM para no descartar
   * accidentalmente candidatos iguales
   * provenientes de peers diferentes.
   */
  return [
    from,
    candidate.sdpMid ??
      "",
    candidate.sdpMLineIndex ??
      "",
    candidate.candidate ??
      "",
  ].join(
    "|"
  );
}

export function setupIceHandlers(
  context:
    Context
): () => void {
  const {
    isStreamer,
    signaling,
    storeRef,
    safeAddIce,
    screenPCsRef,
    pendingScreenCandidatesRef,
    viewerOutScreenPcRef,
    ownerSocketIdRef,
  } =
    context;

  const seenCameraIce =
    new Set<
      string
    >();

  const seenScreenIce =
    new Set<
      string
    >();

  /*
   * CAMERA / MIC ICE
   */
  const offCameraIce =
    signaling.onIce(
      async ({
        from,
        candidate,
      }) => {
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

        if (
          !peer ||
          (
            peer as any
          ).signalingState ===
            "closed"
        ) {
          console.log(
            "[STREAM][ICE] cam sin PC objetivo",
            {
              from,
              isStreamer,
            }
          );

          return;
        }

        const key =
          iceKey(
            from,
            candidate
          );

        if (
          seenCameraIce.has(
            key
          )
        ) {
          return;
        }

        seenCameraIce.add(
          key
        );

        try {
          await safeAddIce(
            peer,
            candidate
          );

          console.log(
            "[STREAM][ICE] cam OK",
            {
              from,
            }
          );
        } catch (
          error
        ) {
          console.warn(
            "[STREAM][ICE] cam FAIL",
            {
              from,
              error,
            }
          );
        }
      }
    );

  /*
   * SCREEN ICE.
   *
   * Solo se activa realmente cuando
   * pasemos las refs de screen-share.
   */
  const offScreenIce =
    signaling
      .onScreenIce &&
    screenPCsRef &&
    pendingScreenCandidatesRef
      ? signaling
          .onScreenIce(
            async ({
              candidate,
              from,
              origin,
            }) => {
              if (!from) {
                return;
              }

              const key =
                iceKey(
                  from,
                  candidate
                );

              if (
                seenScreenIce
                  .has(
                    key
                  )
              ) {
                return;
              }

              seenScreenIce
                .add(
                  key
                );

              let peer =
                screenPCsRef
                  .current[
                    from
                  ];

              /*
               * Igual que la web:
               * fallback viewer -> owner.
               */
              if (
                !peer &&
                !isStreamer &&
                viewerOutScreenPcRef
                  ?.current
              ) {
                const ownerId =
                  ownerSocketIdRef
                    ?.current;

                const matchesOwner =
                  !ownerId ||
                  ownerId ===
                    from;

                if (
                  matchesOwner &&
                  (
                    viewerOutScreenPcRef
                      .current as any
                  ).signalingState !==
                    "closed"
                ) {
                  peer =
                    viewerOutScreenPcRef
                      .current;

                  screenPCsRef
                    .current[
                      from
                    ] =
                      peer;
                }
              }

              if (
                !peer ||
                (
                  peer as any
                ).signalingState ===
                  "closed"
              ) {
                (
                  pendingScreenCandidatesRef
                    .current[
                      from
                    ] ??=
                    []
                ).push(
                  candidate
                );

                console.log(
                  "[STREAM][ICE] screen en buffer",
                  {
                    from,
                  }
                );

                return;
              }

              try {
                await safeAddIce(
                  peer,
                  candidate
                );

                console.log(
                  "[STREAM][ICE] screen OK",
                  {
                    from,
                    origin,
                  }
                );
              } catch (
                error
              ) {
                console.warn(
                  "[STREAM][ICE] screen FAIL",
                  {
                    from,
                    error,
                  }
                );

                (
                  pendingScreenCandidatesRef
                    .current[
                      from
                    ] ??=
                    []
                ).push(
                  candidate
                );
              }
            }
          )
      : () => {};

  return () => {
    offCameraIce();
    offScreenIce();
  };
}
