import type {
  MutableRefObject,
} from "react";

import type {
  MediaStream,
} from "react-native-webrtc";

import {
  STUN_SERVERS,
} from "../constants";

import {
  startPublisherMedia,
} from "../features/cameraMic";

import type {
  IceCandidateLike,
  PeerStore,
  SessionDescriptionLike,
} from "../types";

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
    emitIce:
      (
        candidate:
          IceCandidateLike,

        to:
          string
      ) => void;

    emitOffer:
      (
        offer:
          SessionDescriptionLike,

        to:
          string
      ) => void;

    onRequestOffer:
      (
        callback:
          (
            payload: {
              viewerSocketId:
                string;

              streamId?:
                string;
            }
          ) => void
      ) => () => void;
  };

  storeRef:
    MutableRefObject<
      PeerStore
    >;

  localStreamRef:
    MutableRefObject<
      MediaStream | null
    >;

  /*
   * React Native no tiene:
   *
   * video.srcObject = stream
   *
   * El hook principal guardará este
   * stream en estado para RTCView.
   */
  onLocalStream?:
    (
      stream:
        MediaStream
    ) => void;

  /*
   * Audio/cámara opcional que pudiera
   * enviar el viewer hacia el host.
   */
  onViewerRemoteStream?:
    (
      stream:
        MediaStream,

      viewerSocketId:
        string
    ) => void;
};

export function setupPublisherCam(
  context:
    Context
): () => void {
  const {
    isStreamer,
    signaling,
    storeRef,
    localStreamRef,
    onLocalStream,
    onViewerRemoteStream,
  } =
    context;

  if (!isStreamer) {
    return () => {};
  }

  /*
   * Igual que web:
   * iniciar cámara + mic del host.
   *
   * Guardamos la Promise porque en móvil
   * puede llegar request-offer mientras
   * Android todavía está preparando
   * cámara/mic.
   */
  let mediaPromise:
    Promise<MediaStream> |
    null =
      null;

  const ensureLocalMedia =
    async (): Promise<MediaStream> => {
      if (
        localStreamRef.current
      ) {
        return localStreamRef.current;
      }

      if (!mediaPromise) {
        console.log(
          "[STREAM][HOST] solicitar cámara y micrófono"
        );

        mediaPromise =
          startPublisherMedia()
            .then(
              (
                stream
              ) => {
                localStreamRef.current =
                  stream;

                onLocalStream?.(
                  stream
                );

                console.log(
                  "[STREAM][HOST] medios locales listos",
                  {
                    audioTracks:
                      stream
                        .getAudioTracks()
                        .length,

                    videoTracks:
                      stream
                        .getVideoTracks()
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
                mediaPromise =
                  null;

                console.error(
                  "[STREAM][HOST] startPublisherMedia error",
                  error
                );

                throw error;
              }
            );
      }

      return mediaPromise;
    };

  /*
   * Iniciar inmediatamente,
   * igual que la web.
   */
  void ensureLocalMedia();

  /*
   * request-offer es EL evento que
   * inicia la negociación host -> viewer.
   */
  const offRequestOffer =
    signaling.onRequestOffer(
      async ({
        viewerSocketId,
      }) => {
        if (
          !viewerSocketId
        ) {
          return;
        }

        console.log(
          "[STREAM][HOST] request-offer",
          {
            viewerSocketId,
          }
        );

        let peer =
          storeRef
            .current
            .perViewer[
              viewerSocketId
            ];

        if (
          !isPeerUsable(
            peer
          )
        ) {
          console.log(
            "[STREAM][HOST] crear PC",
            {
              viewerSocketId,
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
                    return;
                  }

                  signaling.emitIce(
                    event.candidate,
                    viewerSocketId
                  );
                },

              onTrack:
                (
                  event
                ) => {
                  const remote =
                    resolveTrackEventStream(
                      event
                    );

                  if (
                    !remote
                  ) {
                    return;
                  }

                  console.log(
                    "[STREAM][HOST] media viewer recibida",
                    {
                      viewerSocketId,

                      audioTracks:
                        remote
                          .getAudioTracks()
                          .length,

                      videoTracks:
                        remote
                          .getVideoTracks()
                          .length,
                    }
                  );

                  onViewerRemoteStream?.(
                    remote,
                    viewerSocketId
                  );
                },
            });

          storeRef
            .current
            .perViewer[
              viewerSocketId
            ] =
              peer;

          (
            peer as any
          ).onconnectionstatechange =
            () => {
              const state =
                (
                  peer as any
                ).connectionState;

              console.log(
                `[STREAM][HOST->${viewerSocketId}] connectionState=${state}`
              );

              if (
                state ===
                  "failed" ||
                state ===
                  "disconnected" ||
                state ===
                  "closed"
              ) {
                try {
                  peer.close();
                } catch {
                  // ignore
                }

                if (
                  storeRef
                    .current
                    .perViewer[
                      viewerSocketId
                    ] ===
                  peer
                ) {
                  delete storeRef
                    .current
                    .perViewer[
                      viewerSocketId
                    ];
                }
              }
            };
        } else {
          console.log(
            "[STREAM][HOST] reutilizar PC",
            {
              viewerSocketId,

              signalingState:
                (
                  peer as any
                ).signalingState,
            }
          );
        }

        let localStream:
          MediaStream;

        try {
          localStream =
            await ensureLocalMedia();
        } catch {
          return;
        }

        /*
         * Igual que web:
         * no duplicar senders.
         */
        const need = {
          audio:
            true,

          video:
            true,
        };

        for (
          const sender
          of peer.getSenders()
        ) {
          if (
            sender
              .track
              ?.kind ===
            "audio"
          ) {
            need.audio =
              false;
          }

          if (
            sender
              .track
              ?.kind ===
            "video"
          ) {
            need.video =
              false;
          }
        }

        if (
          need.audio
        ) {
          const audioTrack =
            localStream
              .getAudioTracks()
              [0];

          if (
            audioTrack
          ) {
            peer.addTrack(
              audioTrack,
              localStream
            );

            console.log(
              "[STREAM][HOST] addTrack AUDIO",
              {
                viewerSocketId,

                id:
                  audioTrack.id,
              }
            );
          }
        }

        if (
          need.video
        ) {
          const videoTrack =
            localStream
              .getVideoTracks()
              [0];

          if (
            videoTrack
          ) {
            peer.addTrack(
              videoTrack,
              localStream
            );

            console.log(
              "[STREAM][HOST] addTrack VIDEO",
              {
                viewerSocketId,

                id:
                  videoTrack.id,
              }
            );
          }
        }

        try {
          console.log(
            "[STREAM][HOST] createOffer",
            {
              viewerSocketId,
            }
          );

          const offer =
            await peer.createOffer();

          await peer
            .setLocalDescription(
              offer
            );

          console.log(
            "[STREAM][HOST] localDescription lista",
            {
              viewerSocketId,

              signalingState:
                (
                  peer as any
                ).signalingState,

              sdpLength:
                offer
                  ?.sdp
                  ?.length ??
                0,
            }
          );

          /*
           * MISMO ORDEN QUE WEB:
           *
           * emitOffer(offer, to)
           */
          signaling.emitOffer(
            offer as SessionDescriptionLike,
            viewerSocketId
          );

          console.log(
            "[STREAM][HOST] OFFER ENVIADA",
            {
              to:
                viewerSocketId,
            }
          );
        } catch (
          error
        ) {
          console.error(
            "[STREAM][HOST] createOffer error",
            {
              viewerSocketId,
              error,
            }
          );
        }
      }
    );

  return () => {
    offRequestOffer();
  };
}
