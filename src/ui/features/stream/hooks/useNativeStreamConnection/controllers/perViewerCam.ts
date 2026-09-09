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

import {
  startViewerMic,
} from "../features/cameraMic";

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

    emitIce:
      (
        candidate:
          IceCandidateLike,

        to:
          string
      ) => void;

    emitAnswer:
      (
        answer:
          SessionDescriptionLike,

        to:
          string
      ) => void;
  };

  storeRef:
    MutableRefObject<
      PeerStore
    >;

  viewerMicRef:
    MutableRefObject<
      MediaStream | null
    >;

  onRemoteStream:
    (
      stream:
        MediaStream
    ) => void;
};

export function setupPerViewerCam(
  context:
    Context
): () => void {
  const {
    isStreamer,
    signaling,
    storeRef,
    viewerMicRef,
    onRemoteStream,
  } =
    context;

  if (isStreamer) {
    return () => {};
  }

  console.log(
    "[CHECK 0][VIEWER] setupPerViewerCam MONTADO"
  );

  let micPromise:
    Promise<MediaStream | null> |
    null =
      null;

  const ensureViewerMic =
    async (): Promise<MediaStream | null> => {
      if (
        viewerMicRef.current
      ) {
        console.log(
          "[CHECK MIC][VIEWER] reutilizando mic existente",
          {
            audioTracks:
              viewerMicRef
                .current
                .getAudioTracks()
                .length,
          }
        );

        return viewerMicRef.current;
      }

      if (!micPromise) {
        console.log(
          "[STREAM][VIEWER] solicitar micrófono"
        );

        micPromise =
          startViewerMic()
            .then(
              (
                stream
              ) => {
                viewerMicRef.current =
                  stream;

                console.log(
                  "[STREAM][VIEWER] mic listo",
                  {
                    streamId:
                      stream.id,

                    audioTracks:
                      stream
                        .getAudioTracks()
                        .length,
                  }
                );

                return stream;
              }
            )
            .catch(
              (
                error
              ) => {
                micPromise =
                  null;

                console.error(
                  "[STREAM][VIEWER] mic error",
                  error
                );

                return null;
              }
            );
      }

      return micPromise;
    };

  void ensureViewerMic();

  const answeredOnce:
    Record<
      string,
      boolean
    > =
      {};

  const remoteStreams:
    Record<
      string,
      MediaStream
    > =
      {};

  /*
   * ESTE listener es fundamental.
   *
   * Si nunca aparece CHECK 1,
   * el problema está ANTES de WebRTC:
   * Socket.IO / signaling / offer.
   */
  const offOffer =
    signaling.onOffer(
      async ({
        offer,
        from,
      }) => {
        console.log(
          "[CHECK 1][VIEWER] OFFER RECIBIDA",
          {
            from,

            type:
              offer
                ?.type,

            sdpLength:
              offer
                ?.sdp
                ?.length ??
              0,

            existingPeers:
              Object.keys(
                storeRef
                  .current
                  .perStreamer
              ),
          }
        );

        if (
          !from ||
          !offer
        ) {
          console.warn(
            "[CHECK 1.1][VIEWER] offer inválida",
            {
              from,
              hasOffer:
                Boolean(
                  offer
                ),
            }
          );

          return;
        }

        let peer =
          storeRef
            .current
            .perStreamer[
              from
            ];

        console.log(
          "[CHECK 1.2][VIEWER] buscar peer",
          {
            from,

            exists:
              Boolean(
                peer
              ),

            usable:
              isPeerUsable(
                peer
              ),

            signalingState:
              peer
                ? (
                    peer as any
                  ).signalingState
                : null,

            connectionState:
              peer
                ? (
                    peer as any
                  ).connectionState
                : null,
          }
        );

        if (
          !isPeerUsable(
            peer
          )
        ) {
          console.log(
            "[CHECK 2][VIEWER] CREAR PEER",
            {
              from,
            }
          );

          peer =
            createPeerConnection({
              iceServers:
                STUN_SERVERS,

              onIce:
                (
                  event
                ) => {
                  if (
                    !event
                      ?.candidate
                  ) {
                    console.log(
                      "[CHECK ICE-OUT][VIEWER] gathering terminado",
                      {
                        to:
                          from,
                      }
                    );

                    return;
                  }

                  console.log(
                    "[CHECK ICE-OUT][VIEWER] candidato generado",
                    {
                      to:
                        from,

                      sdpMid:
                        event
                          .candidate
                          .sdpMid,

                      sdpMLineIndex:
                        event
                          .candidate
                          .sdpMLineIndex,

                      hasCandidate:
                        Boolean(
                          event
                            .candidate
                            .candidate
                        ),
                    }
                  );

                  signaling.emitIce(
                    event.candidate,
                    from
                  );
                },

              onTrack:
                (
                  event
                ) => {
                  console.log(
                    "[CHECK 9][VIEWER] ONTRACK DISPARADO",
                    {
                      from,

                      trackKind:
                        event
                          ?.track
                          ?.kind,

                      trackId:
                        event
                          ?.track
                          ?.id,

                      trackEnabled:
                        event
                          ?.track
                          ?.enabled,

                      trackReadyState:
                        event
                          ?.track
                          ?.readyState,

                      streamsLength:
                        event
                          ?.streams
                          ?.length ??
                        0,

                      firstStreamId:
                        event
                          ?.streams
                          ?.[0]
                          ?.id,
                    }
                  );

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
                    console.warn(
                      "[CHECK 10][VIEWER] ONTRACK SIN MEDIASTREAM",
                      {
                        from,
                      }
                    );

                    return;
                  }

                  remoteStreams[
                    from
                  ] =
                    remote;

                  console.log(
                    "[CHECK 10][VIEWER] MEDIASTREAM REMOTO",
                    {
                      from,

                      streamId:
                        remote.id,

                      audioTracks:
                        remote
                          .getAudioTracks()
                          .length,

                      videoTracks:
                        remote
                          .getVideoTracks()
                          .length,

                      tracks:
                        remote
                          .getTracks()
                          .map(
                            (
                              track
                            ) => ({
                              id:
                                track.id,

                              kind:
                                track.kind,

                              enabled:
                                track.enabled,

                              readyState:
                                track.readyState,
                            })
                          ),

                      streamUrl:
                        remote.toURL(),
                    }
                  );

                  console.log(
                    "[CHECK 11][VIEWER] llamar onRemoteStream()"
                  );

                  onRemoteStream(
                    remote
                  );
                },
            });

          /*
           * Registrar inmediatamente.
           *
           * Así ICE/answer handlers
           * pueden encontrar este peer.
           */
          storeRef
            .current
            .perStreamer[
              from
            ] =
              peer;

          console.log(
            "[CHECK 2.1][VIEWER] peer guardado en perStreamer",
            {
              from,

              peers:
                Object.keys(
                  storeRef
                    .current
                    .perStreamer
                ),
            }
          );

          /*
           * Estados WebRTC adicionales.
           *
           * Estos logs nos dirán si el
           * problema está en ICE.
           */
          (
            peer as any
          ).onsignalingstatechange =
            () => {
              console.log(
                "[CHECK STATE][VIEWER] signalingState",
                {
                  from,

                  state:
                    (
                      peer as any
                    ).signalingState,
                }
              );
            };

          (
            peer as any
          ).oniceconnectionstatechange =
            () => {
              console.log(
                "[CHECK STATE][VIEWER] iceConnectionState",
                {
                  from,

                  state:
                    (
                      peer as any
                    ).iceConnectionState,
                }
              );
            };

          (
            peer as any
          ).onicegatheringstatechange =
            () => {
              console.log(
                "[CHECK STATE][VIEWER] iceGatheringState",
                {
                  from,

                  state:
                    (
                      peer as any
                    ).iceGatheringState,
                }
              );
            };

          /*
           * Agregar mic del viewer
           * al MISMO peer.
           */
          const micStream =
            await ensureViewerMic();

          if (
            micStream
          ) {
            const alreadyHasAudio =
              peer
                .getSenders()
                .some(
                  (
                    sender
                  ) =>
                    sender
                      .track
                      ?.kind ===
                    "audio"
                );

            console.log(
              "[CHECK MIC][VIEWER] comprobar sender",
              {
                from,
                alreadyHasAudio,
              }
            );

            if (
              !alreadyHasAudio
            ) {
              for (
                const track
                of micStream
                  .getAudioTracks()
              ) {
                peer.addTrack(
                  track,
                  micStream
                );

                console.log(
                  "[CHECK MIC][VIEWER] addTrack MIC",
                  {
                    to:
                      from,

                    id:
                      track.id,

                    enabled:
                      track.enabled,

                    readyState:
                      track.readyState,
                  }
                );
              }
            }
          }

          (
            peer as any
          ).onconnectionstatechange =
            () => {
              const state =
                (
                  peer as any
                ).connectionState;

              console.log(
                "[CHECK STATE][VIEWER] connectionState",
                {
                  from,
                  state,
                }
              );

              if (
                state ===
                  "failed" ||
                state ===
                  "disconnected" ||
                state ===
                  "closed"
              ) {
                console.warn(
                  "[CHECK STATE][VIEWER] cerrar peer",
                  {
                    from,
                    state,
                  }
                );

                try {
                  peer.close();
                } catch {
                  // ignore
                }

                if (
                  storeRef
                    .current
                    .perStreamer[
                      from
                    ] ===
                  peer
                ) {
                  delete storeRef
                    .current
                    .perStreamer[
                      from
                    ];
                }

                delete remoteStreams[
                  from
                ];

                answeredOnce[
                  from
                ] =
                  false;
              }
            };
        } else {
          console.log(
            "[CHECK 2.2][VIEWER] reutilizando peer existente",
            {
              from,

              signalingState:
                (
                  peer as any
                ).signalingState,

              connectionState:
                (
                  peer as any
                ).connectionState,
            }
          );
        }

        if (
          answeredOnce[
            from
          ]
        ) {
          console.log(
            "[CHECK DUP][VIEWER] offer duplicada ignorada",
            {
              from,
            }
          );

          return;
        }

        try {
          console.log(
            "[CHECK 3][VIEWER] antes setRemoteDescription",
            {
              from,

              signalingState:
                (
                  peer as any
                ).signalingState,

              remoteDescription:
                Boolean(
                  (
                    peer as any
                  ).remoteDescription
                ),
            }
          );

          await peer
            .setRemoteDescription(
              new RTCSessionDescription(
                offer as any
              )
            );

          console.log(
            "[CHECK 4][VIEWER] setRemoteDescription OK",
            {
              from,

              signalingState:
                (
                  peer as any
                ).signalingState,

              remoteDescriptionType:
                (
                  peer as any
                )
                  .remoteDescription
                  ?.type,
            }
          );

          console.log(
            "[CHECK ICE][VIEWER] flushQueuedIce()"
          );

          await flushQueuedIce(
            peer
          );

          console.log(
            "[CHECK 5][VIEWER] createAnswer()"
          );

          const answer =
            await peer
              .createAnswer();

          console.log(
            "[CHECK 6][VIEWER] createAnswer OK",
            {
              type:
                answer.type,

              sdpLength:
                answer
                  ?.sdp
                  ?.length ??
                0,
            }
          );

          console.log(
            "[CHECK 7][VIEWER] antes setLocalDescription(answer)"
          );

          await peer
            .setLocalDescription(
              answer
            );

          console.log(
            "[CHECK 8][VIEWER] setLocalDescription ANSWER OK",
            {
              signalingState:
                (
                  peer as any
                ).signalingState,

              localDescriptionType:
                (
                  peer as any
                )
                  .localDescription
                  ?.type,

              iceGatheringState:
                (
                  peer as any
                ).iceGatheringState,
            }
          );

          answeredOnce[
            from
          ] =
            true;

          signaling.emitAnswer(
            answer as SessionDescriptionLike,
            from
          );

          console.log(
            "[CHECK 8.1][VIEWER] ANSWER ENVIADA",
            {
              to:
                from,

              type:
                answer.type,

              sdpLength:
                answer
                  ?.sdp
                  ?.length ??
                0,
            }
          );
        } catch (
          error
        ) {
          console.error(
            "[CHECK ERROR][VIEWER] procesar offer",
            {
              from,

              signalingState:
                (
                  peer as any
                )
                  ?.signalingState,

              connectionState:
                (
                  peer as any
                )
                  ?.connectionState,

              iceConnectionState:
                (
                  peer as any
                )
                  ?.iceConnectionState,

              error,
            }
          );

          answeredOnce[
            from
          ] =
            false;
        }
      }
    );

  return () => {
    console.log(
      "[CHECK 0][VIEWER] setupPerViewerCam CLEANUP"
    );

    offOffer();
  };
}
