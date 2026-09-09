import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  mediaDevices,
  MediaStream,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
} from "react-native-webrtc";

/*
 * Usa aquí exactamente el mismo import
 * de useSocket que ya funciona dentro de
 * useNativeStreamConnection.ts.
 */
import {
  useSocket,
} from "../../../providers/SocketProvider";

import {
  STREAM_SOCKET_EVENTS,
} from "../constants/streamSocketEvents";

type UseNativeScreenShareParams = {
  enabled: boolean;

  streamId: string;
  isStreamer: boolean;

  viewerSocketIds: string[];
};

type ScreenOfferPayload = {
  offer: any;
  from: string;
};

type ScreenAnswerPayload = {
  answer: any;
  from?: string;
};

type ScreenIcePayload = {
  candidate: any;
  from: string;
};

const RTC_CONFIGURATION = {
  iceServers: [
    {
      urls:
        "stun:stun.l.google.com:19302",
    },
  ],
};

function closePeer(
  peer?:
    RTCPeerConnection | null
) {
  if (!peer) {
    return;
  }

  try {
    peer.close();
  } catch {
    // Ya estaba cerrado.
  }
}

function serializeCandidate(
  candidate: any
) {
  if (!candidate) {
    return null;
  }

  return typeof candidate.toJSON ===
    "function"
    ? candidate.toJSON()
    : candidate;
}

export function useNativeScreenShare({
  enabled,
  streamId,
  isStreamer,
  viewerSocketIds,
}: UseNativeScreenShareParams) {
  const socket =
    useSocket();

  const [
    localScreenStream,
    setLocalScreenStream,
  ] =
    useState<MediaStream | null>(
      null
    );

  const [
    remoteScreenStream,
    setRemoteScreenStream,
  ] =
    useState<MediaStream | null>(
      null
    );

  const [
    isScreenSharing,
    setIsScreenSharing,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState<string | null>(
      null
    );

  const localScreenRef =
    useRef<MediaStream | null>(
      null
    );

  /*
   * El anfitrión tiene una conexión
   * de pantalla por espectador.
   */
  const ownerPeersRef =
    useRef<
      Record<
        string,
        RTCPeerConnection
      >
    >({});

  /*
   * El espectador tiene una sola conexión
   * para recibir la pantalla del anfitrión.
   */
  const viewerPeerRef =
    useRef<RTCPeerConnection | null>(
      null
    );

  const ownerSocketIdRef =
    useRef<string | null>(
      null
    );

  const pendingIceRef =
    useRef<
      Record<string, any[]>
    >({});

  const mountedRef =
    useRef(true);

  const createPeer =
    useCallback(() => {
      return new RTCPeerConnection(
        RTC_CONFIGURATION as any
      );
    }, []);

  const closeOwnerPeers =
    useCallback(() => {
      Object.values(
        ownerPeersRef.current
      ).forEach(
        closePeer
      );

      ownerPeersRef.current =
        {};
    }, []);

  const clearRemoteScreen =
    useCallback(() => {
      closePeer(
        viewerPeerRef.current
      );

      viewerPeerRef.current =
        null;

      if (
        mountedRef.current
      ) {
        setRemoteScreenStream(
          null
        );

        if (!isStreamer) {
          setIsScreenSharing(
            false
          );
        }
      }
    }, [isStreamer]);

  const stopLocalTracks =
    useCallback(() => {
      localScreenRef.current
        ?.getTracks()
        .forEach(
          (track) => {
            try {
              track.stop();
            } catch {
              // Ya estaba detenido.
            }
          }
        );

      localScreenRef.current =
        null;
    }, []);

  const stopScreenShare =
    useCallback(
      (
        notifyServer = true
      ) => {
        stopLocalTracks();
        closeOwnerPeers();

        if (
          mountedRef.current
        ) {
          setLocalScreenStream(
            null
          );

          setIsScreenSharing(
            false
          );
        }

        if (
          notifyServer &&
          streamId
        ) {
          socket.emit(
            STREAM_SOCKET_EVENTS
              .STOP_SCREEN_SHARE,
            {
              streamId,
            }
          );
        }
      },
      [
        socket,
        streamId,
        stopLocalTracks,
        closeOwnerPeers,
      ]
    );

  const flushPendingIce =
    useCallback(
      async (
        remoteSocketId:
          string,

        peer:
          RTCPeerConnection
      ) => {
        const candidates =
          pendingIceRef
            .current[
            remoteSocketId
          ] ?? [];

        for (
          const candidate of
          candidates
        ) {
          try {
            await peer.addIceCandidate(
              new RTCIceCandidate(
                candidate
              )
            );
          } catch (
            error
          ) {
            console.warn(
              "[SCREEN] ICE pendiente rechazado",
              error
            );
          }
        }

        delete pendingIceRef
          .current[
          remoteSocketId
        ];
      },
      []
    );

  const getPeerForRemote =
    useCallback(
      (
        remoteSocketId:
          string
      ) => {
        if (isStreamer) {
          return (
            ownerPeersRef
              .current[
              remoteSocketId
            ] ?? null
          );
        }

        return (
          viewerPeerRef.current
        );
      },
      [isStreamer]
    );

  const addIceCandidate =
    useCallback(
      async (
        from: string,
        candidate: any
      ) => {
        const peer =
          getPeerForRemote(
            from
          );

        const hasRemoteDescription =
          Boolean(
            (
              peer as any
            )?.remoteDescription
          );

        if (
          !peer ||
          !hasRemoteDescription
        ) {
          const current =
            pendingIceRef
              .current[from] ??
            [];

          pendingIceRef.current[
            from
          ] = [
            ...current,
            candidate,
          ];

          return;
        }

        try {
          await peer.addIceCandidate(
            new RTCIceCandidate(
              candidate
            )
          );
        } catch (
          error
        ) {
          console.warn(
            "[SCREEN] ICE rechazado",
            error
          );
        }
      },
      [
        getPeerForRemote,
      ]
    );

  const createScreenOffer =
    useCallback(
      async (
        viewerSocketId:
          string
      ) => {
        const screenStream =
          localScreenRef.current;

        if (
          !isStreamer ||
          !screenStream ||
          !viewerSocketId
        ) {
          return;
        }

        closePeer(
          ownerPeersRef
            .current[
            viewerSocketId
          ]
        );

        const peer =
          createPeer();

        ownerPeersRef.current[
          viewerSocketId
        ] = peer;

        screenStream
          .getTracks()
          .forEach(
            (track) => {
              (
                peer as any
              ).addTrack(
                track,
                screenStream
              );
            }
          );

        (
          peer as any
        ).onicecandidate = (
          event: any
        ) => {
          const candidate =
            serializeCandidate(
              event?.candidate
            );

          if (!candidate) {
            return;
          }

          socket.emit(
            STREAM_SOCKET_EVENTS
              .SCREEN_ICE,
            {
              streamId,

              to:
                viewerSocketId,

              candidate,
            }
          );
        };

        const offer =
          await peer.createOffer({
            offerToReceiveAudio:
              false,

            offerToReceiveVideo:
              false,
          } as any);

        await peer.setLocalDescription(
          offer
        );

        socket.emit(
          STREAM_SOCKET_EVENTS
            .SCREEN_OFFER,
          {
            streamId,

            to:
              viewerSocketId,

            offer,
          }
        );
      },
      [
        isStreamer,
        createPeer,
        socket,
        streamId,
      ]
    );

  const acceptScreenOffer =
    useCallback(
      async ({
        offer,
        from,
      }: ScreenOfferPayload) => {
        if (
          isStreamer ||
          !offer ||
          !from
        ) {
          return;
        }

        ownerSocketIdRef.current =
          from;

        closePeer(
          viewerPeerRef.current
        );

        const peer =
          createPeer();

        viewerPeerRef.current =
          peer;

        (
          peer as any
        ).ontrack = (
          event: any
        ) => {
          const stream =
            event?.streams?.[0];

          if (
            stream &&
            mountedRef.current
          ) {
            setRemoteScreenStream(
              stream
            );

            setIsScreenSharing(
              true
            );
          }
        };

        /*
         * Compatibilidad con versiones que
         * todavía disparan onaddstream.
         */
        (
          peer as any
        ).onaddstream = (
          event: any
        ) => {
          if (
            event?.stream &&
            mountedRef.current
          ) {
            setRemoteScreenStream(
              event.stream
            );

            setIsScreenSharing(
              true
            );
          }
        };

        (
          peer as any
        ).onicecandidate = (
          event: any
        ) => {
          const candidate =
            serializeCandidate(
              event?.candidate
            );

          if (!candidate) {
            return;
          }

          socket.emit(
            STREAM_SOCKET_EVENTS
              .SCREEN_ICE,
            {
              streamId,
              to: from,
              candidate,
            }
          );
        };

        await peer.setRemoteDescription(
          new RTCSessionDescription(
            offer
          )
        );

        await flushPendingIce(
          from,
          peer
        );

        const answer =
          await peer.createAnswer();

        await peer.setLocalDescription(
          answer
        );

        socket.emit(
          STREAM_SOCKET_EVENTS
            .SCREEN_ANSWER,
          {
            streamId,
            to: from,
            answer,
          }
        );
      },
      [
        isStreamer,
        createPeer,
        socket,
        streamId,
        flushPendingIce,
      ]
    );

  const acceptScreenAnswer =
    useCallback(
      async ({
        answer,
        from,
      }: ScreenAnswerPayload) => {
        if (
          !isStreamer ||
          !answer ||
          !from
        ) {
          return;
        }

        const peer =
          ownerPeersRef
            .current[from];

        if (!peer) {
          return;
        }

        await peer.setRemoteDescription(
          new RTCSessionDescription(
            answer
          )
        );

        await flushPendingIce(
          from,
          peer
        );
      },
      [
        isStreamer,
        flushPendingIce,
      ]
    );

  const startScreenShare =
    useCallback(async () => {
      if (!isStreamer) {
        return;
      }

      if (
        localScreenRef.current
      ) {
        return;
      }

      try {
        setErrorMessage(
          null
        );

        /*
         * resolutionScale reduce consumo de
         * subida y procesamiento en Android.
         */
        const stream =
          await (
            mediaDevices as any
          ).getDisplayMedia({
            android: {
              createConfigForDefaultDisplay:
                true,

              resolutionScale:
                0.65,
            },
          });

        const videoTrack =
          stream
            .getVideoTracks()
            ?.[0];

        if (!videoTrack) {
          throw new Error(
            "No se obtuvo la pantalla."
          );
        }

        localScreenRef.current =
          stream;

        setLocalScreenStream(
          stream
        );

        setIsScreenSharing(
          true
        );

        /*
         * Android llama onended cuando el
         * usuario detiene la captura desde
         * la notificación del sistema.
         */
        (
          videoTrack as any
        ).onended = () => {
          stopScreenShare();
        };

        socket.emit(
          STREAM_SOCKET_EVENTS
            .START_SCREEN_SHARE,
          {
            streamId,
          }
        );

        await Promise.allSettled(
          viewerSocketIds.map(
            createScreenOffer
          )
        );
      } catch (
        error: any
      ) {
        const normalized =
          String(
            error?.message ??
            ""
          ).toLowerCase();

        const canceled =
          error?.name ===
            "NotAllowedError" ||
          error?.name ===
            "AbortError" ||
          normalized.includes(
            "cancel"
          ) ||
          normalized.includes(
            "denied"
          ) ||
          normalized.includes(
            "permiso"
          );

        if (!canceled) {
          setErrorMessage(
            error?.message ||
              "No se pudo compartir la pantalla."
          );
        }

        stopScreenShare(
          false
        );
      }
    }, [
      isStreamer,
      socket,
      streamId,
      viewerSocketIds,
      createScreenOffer,
      stopScreenShare,
    ]);

  /*
   * Cuando entra un espectador nuevo mientras
   * la pantalla ya está activa, se crea su
   * conexión sin reiniciar la captura.
   */
  useEffect(() => {
    if (
      !enabled ||
      !isStreamer ||
      !localScreenRef.current
    ) {
      return;
    }

    viewerSocketIds.forEach(
      (
        viewerSocketId
      ) => {
        if (
          !ownerPeersRef
            .current[
            viewerSocketId
          ]
        ) {
          void createScreenOffer(
            viewerSocketId
          );
        }
      }
    );
  }, [
    enabled,
    isStreamer,
    viewerSocketIds,
    createScreenOffer,
  ]);

  useEffect(() => {
    if (
      !enabled ||
      !streamId
    ) {
      return;
    }

    const onRequestScreenShare = (
      payload: {
        viewerSocketId?: string;
      }
    ) => {
      if (
        !isStreamer ||
        !payload
          ?.viewerSocketId
      ) {
        return;
      }

      void createScreenOffer(
        payload.viewerSocketId
      );
    };

    const onScreenOffer = (
      payload:
        ScreenOfferPayload
    ) => {
      void acceptScreenOffer(
        payload
      );
    };

    const onScreenAnswer = (
      payload:
        ScreenAnswerPayload
    ) => {
      void acceptScreenAnswer(
        payload
      );
    };

    const onScreenIce = (
      payload:
        ScreenIcePayload
    ) => {
      if (
        !payload?.from ||
        !payload?.candidate
      ) {
        return;
      }

      void addIceCandidate(
        payload.from,
        payload.candidate
      );
    };

    const onStopScreenShare =
      () => {
        if (!isStreamer) {
          clearRemoteScreen();
        }
      };

    const onCurrentState = (
      payload: {
        isSharingScreen?:
          boolean;
      }
    ) => {
      if (
        !isStreamer &&
        payload
          ?.isSharingScreen
      ) {
        socket.emit(
          STREAM_SOCKET_EVENTS
            .REQUEST_SCREEN_SHARE,
          {
            streamId,
          }
        );
      }

      if (
        !isStreamer &&
        payload
          ?.isSharingScreen ===
          false
      ) {
        clearRemoteScreen();
      }
    };

    const onOwner = (
      payload: {
        ownerSocketId?:
          string;
      }
    ) => {
      ownerSocketIdRef.current =
        payload
          ?.ownerSocketId ??
        null;
    };

    const requestCurrentScreen =
      () => {
        if (!isStreamer) {
          socket.emit(
            STREAM_SOCKET_EVENTS
              .REQUEST_SCREEN_SHARE,
            {
              streamId,
            }
          );
        }
      };

    socket.on(
      STREAM_SOCKET_EVENTS
        .REQUEST_SCREEN_SHARE,
      onRequestScreenShare
    );

    socket.on(
      STREAM_SOCKET_EVENTS
        .SCREEN_OFFER,
      onScreenOffer
    );

    socket.on(
      STREAM_SOCKET_EVENTS
        .SCREEN_ANSWER,
      onScreenAnswer
    );

    socket.on(
      STREAM_SOCKET_EVENTS
        .SCREEN_ICE,
      onScreenIce
    );

    socket.on(
      STREAM_SOCKET_EVENTS
        .STOP_SCREEN_SHARE,
      onStopScreenShare
    );

    socket.on(
      STREAM_SOCKET_EVENTS
        .CURRENT_STATE,
      onCurrentState
    );

    socket.on(
      STREAM_SOCKET_EVENTS
        .OWNER,
      onOwner
    );

    socket.on(
      "connect",
      requestCurrentScreen
    );

    requestCurrentScreen();

    return () => {
      socket.off(
        STREAM_SOCKET_EVENTS
          .REQUEST_SCREEN_SHARE,
        onRequestScreenShare
      );

      socket.off(
        STREAM_SOCKET_EVENTS
          .SCREEN_OFFER,
        onScreenOffer
      );

      socket.off(
        STREAM_SOCKET_EVENTS
          .SCREEN_ANSWER,
        onScreenAnswer
      );

      socket.off(
        STREAM_SOCKET_EVENTS
          .SCREEN_ICE,
        onScreenIce
      );

      socket.off(
        STREAM_SOCKET_EVENTS
          .STOP_SCREEN_SHARE,
        onStopScreenShare
      );

      socket.off(
        STREAM_SOCKET_EVENTS
          .CURRENT_STATE,
        onCurrentState
      );

      socket.off(
        STREAM_SOCKET_EVENTS
          .OWNER,
        onOwner
      );

      socket.off(
        "connect",
        requestCurrentScreen
      );

      closeOwnerPeers();
      clearRemoteScreen();
      stopLocalTracks();
    };
  }, [
    enabled,
    streamId,
    isStreamer,
    socket,
    createScreenOffer,
    acceptScreenOffer,
    acceptScreenAnswer,
    addIceCandidate,
    clearRemoteScreen,
    closeOwnerPeers,
    stopLocalTracks,
  ]);

  useEffect(() => {
    return () => {
      mountedRef.current =
        false;
    };
  }, []);

  return {
    localScreenStream,
    remoteScreenStream,

    isScreenSharing,
    errorMessage,

    startScreenShare,
    stopScreenShare,
  };
}
