import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  MediaStream,
} from "react-native-webrtc";

import {
  useSocket,
} from "../../../../providers/SocketProvider";

import {
  createLeaveHandlers,
} from "./leaveStream";

import {
  createMediaControls,
} from "./mediaControls";

import {
  setupPublisherCam,
} from "./controllers/publisherCam";

import {
  setupPerViewerCam,
} from "./controllers/perViewerCam";

import {
  setupAnswersHandlers,
} from "./controllers/answersHandlers";

import {
  setupIceHandlers,
} from "./controllers/iceHandlers";

import {
  createSignalingClient,
} from "./signaling/signalingClient";

import {
  safeAddIce,
} from "./utils/ice";

import {
  createPeerStore,
} from "./webrtc/peerStore";

import type {
  ConnectionStatus,
  PeerStore,
  StreamViewer,
  UseNativeStreamConnectionParams,
} from "./types";

export function useNativeStreamConnection({
  enabled,
  streamId,
  isStreamer,
  accessCode,
  onStreamEnd,
}: UseNativeStreamConnectionParams) {
  const socket =
    useSocket();

  /*
   * UI state.
   */
  const [
    viewers,
    setViewers,
  ] =
    useState<
      StreamViewer[]
    >(
      []
    );

  const [
    localStream,
    setLocalStream,
  ] =
    useState<
      MediaStream | null
    >(
      null
    );

  const [
    remoteStream,
    setRemoteStream,
  ] =
    useState<
      MediaStream | null
    >(
      null
    );

  const [
    status,
    setStatus,
  ] =
    useState<
      ConnectionStatus
    >(
      "idle"
    );

  const [
    error,
    setError,
  ] =
    useState<
      string | null
    >(
      null
    );

  const [
    isCamOn,
    setCamOn,
  ] =
    useState(
      true
    );

  const [
    isMicOn,
    setMicOn,
  ] =
    useState(
      true
    );

  /*
   * WebRTC refs.
   *
   * Igual concepto que web.
   */
  const storeRef =
    useRef<
      PeerStore
    >(
      createPeerStore()
    );

  const localStreamRef =
    useRef<
      MediaStream | null
    >(
      null
    );

  const viewerMicRef =
    useRef<
      MediaStream | null
    >(
      null
    );

  /*
   * Mantener accessCode actualizado
   * sin reconstruir innecesariamente
   * el effect completo.
   */
  const accessCodeRef =
    useRef<
      string | undefined
    >(
      accessCode
    );

  useEffect(
    () => {
      accessCodeRef.current =
        accessCode;
    },
    [
      accessCode,
    ]
  );

  /*
   * createSignalingClient solamente
   * cambia cuando cambia el objeto
   * Socket o el stream.
   */
  const signaling =
    useMemo(
      () => {
        if (
          !socket ||
          !streamId
        ) {
          return null;
        }

        return createSignalingClient(
          socket,
          streamId
        );
      },
      [
        socket,
        streamId,
      ]
    );

  /*
   * Controls.
   *
   * Host:
   * localStreamRef = camera + mic.
   *
   * Viewer:
   * viewerMicRef = mic.
   */
  const mediaControls =
    useMemo(
      () => {
        if (!socket) {
          return null;
        }

        return createMediaControls({
          streamId,

          socket,

          localStream:
            () =>
              isStreamer
                ? localStreamRef.current
                : viewerMicRef.current,

          setCamOn,

          setMicOn,
        });
      },
      [
        socket,
        streamId,
        isStreamer,
      ]
    );

  /*
   * Handler manual para salir.
   */
  const handleLeaveStream =
    useCallback(
      () => {
        if (
          !signaling
        ) {
          return;
        }

        const {
          leaveStream,
        } =
          createLeaveHandlers({
            localStreamRef,
            viewerMicRef,
            storeRef,

            signaling,

            onStreamEnd,

            onLocalStreamCleared:
              () => {
                setLocalStream(
                  null
                );
              },

            onRemoteStreamCleared:
              () => {
                setRemoteStream(
                  null
                );
              },
          });

        leaveStream();

        setStatus(
          "ended"
        );
      },
      [
        signaling,
        onStreamEnd,
      ]
    );

  /*
   * ========================================================
   * EFECTO PRINCIPAL
   *
   * Equivalente al useEffect principal de la WEB.
   * ========================================================
   */
  useEffect(
    () => {
      if (
        !enabled ||
        !socket ||
        !signaling ||
        !streamId
      ) {
        return;
      }

      console.log(
        "[STREAM] montar conexión",
        {
          streamId,
          isStreamer,
          socketId:
            socket.id,
          connected:
            socket.connected,
        }
      );

      setStatus(
        "joining"
      );

      setError(
        null
      );

      signaling.setRole(
        isStreamer
          ? "owner"
          : "viewer"
      );

      /*
       * IMPORTANTE:
       *
       * A diferencia de la WEB actual,
       * registramos TODOS los listeners
       * antes de hacer join-stream.
       *
       * Así el viewer no puede perder
       * una offer rápida.
       */

      /*
       * ----------------------------------------------------
       * 1. Estado inicial
       * ----------------------------------------------------
       */
      const offCurrentState =
        signaling.onCurrentStreamState(
          ({
            hasCamera,
            hasMic,
          }) => {
            console.log(
              "[STREAM] current-state",
              {
                hasCamera,
                hasMic,
              }
            );

            if (
              typeof hasCamera ===
              "boolean"
            ) {
              setCamOn(
                hasCamera
              );
            }

            if (
              typeof hasMic ===
              "boolean"
            ) {
              setMicOn(
                hasMic
              );
            }
          }
        );

      /*
       * ----------------------------------------------------
       * 2. Owner actual
       * ----------------------------------------------------
       */
      const offOwner =
        signaling.onStreamOwner(
          ({
            ownerSocketId,
          }) => {
            console.log(
              "[STREAM] stream-owner",
              {
                ownerSocketId,
                isStreamer,
              }
            );
          }
        );

      /*
       * ----------------------------------------------------
       * 3. Cámara del HOST
       *
       * HOST:
       * request-offer
       *   -> perViewer[socketId]
       *   -> offer
       * ----------------------------------------------------
       */
      const publisherCleanup =
        setupPublisherCam({
          isStreamer,

          signaling,

          storeRef,

          localStreamRef,

          onLocalStream:
            (
              stream
            ) => {
              localStreamRef.current =
                stream;

              setLocalStream(
                stream
              );
            },

          onViewerRemoteStream:
            (
              stream,
              viewerSocketId
            ) => {
              console.log(
                "[STREAM][HOST] media del viewer",
                {
                  viewerSocketId,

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
            },
        });

      /*
       * ----------------------------------------------------
       * 4. VIEWER
       *
       * offer
       *   -> perStreamer[from]
       *   -> answer
       *   -> ontrack
       *   -> setRemoteStream()
       * ----------------------------------------------------
       */
      const perViewerCleanup =
        setupPerViewerCam({
          isStreamer,

          signaling,

          storeRef,

          viewerMicRef,

          onRemoteStream:
            (
              stream
            ) => {
              console.log(
                "[STREAM][VIEWER] guardar remoteStream",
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

              setRemoteStream(
                stream
              );

              setStatus(
                "connected"
              );
            },
        });

      /*
       * ----------------------------------------------------
       * 5. Answers.
       * ----------------------------------------------------
       */
      const answersCleanup =
        setupAnswersHandlers({
          isStreamer,

          signaling,

          storeRef,
        });

      /*
       * ----------------------------------------------------
       * 6. ICE.
       * ----------------------------------------------------
       */
      const iceCleanup =
        setupIceHandlers({
          isStreamer,

          signaling,

          storeRef,

          safeAddIce,
        });

      /*
       * ----------------------------------------------------
       * 7. Viewers.
       *
       * SOLO UI.
       *
       * NO iniciar WebRTC desde aquí.
       * ----------------------------------------------------
       */
      const offViewers =
        signaling.onUpdateViewers(
          ({
            viewers:
              nextViewers,
          }) => {
            const normalized =
              Array.isArray(
                nextViewers
              )
                ? nextViewers
                : [];

            console.log(
              "[STREAM] update-viewers SOLO UI",
              {
                viewers:
                  normalized.length,

                isStreamer,
              }
            );

            setViewers(
              normalized
            );
          }
        );

      /*
       * ----------------------------------------------------
       * 8. Stream ended.
       * ----------------------------------------------------
       */
      const offEnded =
        signaling.onStreamEnded(
          () => {
            console.log(
              "[STREAM] stream-ended"
            );

            const {
              stopLocalMedia,
            } =
              createLeaveHandlers({
                localStreamRef,
                viewerMicRef,
                storeRef,

                signaling,

                onLocalStreamCleared:
                  () => {
                    setLocalStream(
                      null
                    );
                  },

                onRemoteStreamCleared:
                  () => {
                    setRemoteStream(
                      null
                    );
                  },
              });

            stopLocalMedia();

            setStatus(
              "ended"
            );

            onStreamEnd?.();
          }
        );

      /*
       * ----------------------------------------------------
       * 9. Kicked.
       * ----------------------------------------------------
       */
      const offKicked =
        signaling.onKicked(
          () => {
            console.warn(
              "[STREAM] kicked"
            );

            const {
              stopLocalMedia,
            } =
              createLeaveHandlers({
                localStreamRef,
                viewerMicRef,
                storeRef,
                signaling,

                onLocalStreamCleared:
                  () =>
                    setLocalStream(
                      null
                    ),

                onRemoteStreamCleared:
                  () =>
                    setRemoteStream(
                      null
                    ),
              });

            stopLocalMedia();

            setStatus(
              "kicked"
            );

            onStreamEnd?.();
          }
        );

      /*
       * ----------------------------------------------------
       * 10. Error.
       * ----------------------------------------------------
       */
      const offStreamError =
        signaling.onStreamError(
          ({
            message,
          }) => {
            console.error(
              "[STREAM] stream-error",
              {
                message,
              }
            );

            setError(
              message
            );

            setStatus(
              "error"
            );
          }
        );

      /*
       * ----------------------------------------------------
       * 11. JOIN.
       *
       * AHORA sí.
       *
       * Todos los listeners anteriores
       * ya están instalados.
       * ----------------------------------------------------
       */

      const joinCurrentSocket =
        () => {
          console.log(
            "[STREAM][SOCKET] join",
            {
              socketId:
                socket.id,

              connected:
                socket.connected,

              streamId,
            }
          );

          signaling.joinStream(
            accessCodeRef.current
          );
        };

      /*
       * Reconnect:
       *
       * misma instancia Socket.IO,
       * pero nuevo socket.id.
       *
       * volver a entrar a la room.
       */
      const offConnect =
        signaling.onConnect(
          () => {
            console.log(
              "[STREAM][SOCKET] connected",
              {
                socketId:
                  socket.id,
              }
            );

            joinCurrentSocket();
          }
        );

      if (
        socket.connected
      ) {
        joinCurrentSocket();
      } else {
        console.log(
          "[STREAM][SOCKET] esperando connect antes de join"
        );
      }

      /*
       * ----------------------------------------------------
       * CLEANUP
       * ----------------------------------------------------
       */
      return () => {
        console.log(
          "[STREAM] cleanup signaling",
          {
            isStreamer,
            streamId,
          }
        );

        /*
         * Quitar listeners exactos.
         *
         * NO:
         *
         * socket.off()
         *
         * porque el socket es compartido
         * por mensajería, notificaciones,
         * feed, etc.
         */
        offConnect();
        offCurrentState();
        offOwner();

        offViewers();
        offEnded();
        offKicked();
        offStreamError();

        publisherCleanup();
        perViewerCleanup();
        answersCleanup();
        iceCleanup();

        /*
         * Igual que web:
         * al desmontar la sala,
         * salir de la room.
         */
        try {
          signaling.leaveStream();
        } catch {
          // ignore
        }

        /*
         * Apagar media y cerrar peers.
         */
        const {
          stopLocalMedia,
        } =
          createLeaveHandlers({
            localStreamRef,
            viewerMicRef,
            storeRef,
            signaling,
          });

        stopLocalMedia();

        setLocalStream(
          null
        );

        setRemoteStream(
          null
        );

        setViewers(
          []
        );
      };
    },
    [
      enabled,
      socket,
      signaling,
      streamId,
      isStreamer,
      onStreamEnd,
    ]
  );

  const toggleCamera =
    useCallback(
      () => {
        mediaControls
          ?.toggleCamera();
      },
      [
        mediaControls,
      ]
    );

  const toggleMic =
    useCallback(
      () => {
        mediaControls
          ?.toggleMic();
      },
      [
        mediaControls,
      ]
    );

  const endStream =
    useCallback(
      () => {
        if (
          !signaling
        ) {
          return;
        }

        signaling.endStream();
      },
      [
        signaling,
      ]
    );

  return {
    /*
     * Streams para UI.
     */
    localStream,
    remoteStream,

    /*
     * Viewer list.
     */
    viewers,

    /*
     * Estado.
     */
    status,
    error,

    isCamOn,
    isMicOn,

    /*
     * Controls.
     */
    toggleCamera,
    toggleMic,

    handleLeaveStream,
    endStream,

    /*
     * Útil para diagnóstico/UI.
     */
    socketId:
      socket?.id ??
      null,

    connected:
      socket
        ?.connected ??
      false,
  };
}
