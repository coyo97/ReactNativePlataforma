import {
  EVENTS,
} from "../../../../../../utils/socket/events";

import type {
  IceCandidateLike,
  SessionDescriptionLike,
} from "../types";

import type {
  AnswerPayload,
  CurrentStreamState,
  IcePayload,
  OfferPayload,
  ScreenAnswerPayload,
  ScreenIcePayload,
  ScreenOfferPayload,
  SocketLike,
  ViewerJoinedRequest,
} from "./types";

type StreamRole =
  | "owner"
  | "viewer"
  | "unknown";

export function createSignalingClient(
  socket:
    SocketLike,

  streamId:
    string
) {
  let role:
    StreamRole =
      "unknown";

  let lastOwnerSocketId:
    string | undefined;

  const tag =
    () =>
      `[SIG][${role}][stream:${streamId}]`;

  const setRole =
    (
      nextRole:
        StreamRole
    ) => {
      role =
        nextRole;

      console.log(
        `${tag()} role`,
        nextRole
      );
    };

  const getOwnerSocketId =
    () =>
      lastOwnerSocketId;

  const requireTarget =
    (
      to?:
        string,

      label =
        "emit"
    ): to is string => {
      if (!to) {
        console.warn(
          `${tag()} ${label}: falta destinatario`
        );

        return false;
      }

      return true;
    };

  const serializeIceCandidate =
    (
      candidate:
        IceCandidateLike
    ) => {
      if (
        typeof candidate
          ?.toJSON ===
        "function"
      ) {
        return candidate
          .toJSON();
      }

      return candidate;
    };

  /*
   * JOIN / LEAVE
   */

  const joinStream =
    (
      accessCode?:
        string
    ) => {
      console.log(
        `${tag()} joinStream()`
      );

      socket.emit(
        EVENTS.JOIN_STREAM,
        {
          streamId,
          accessCode,
        }
      );
    };

  const leaveStream =
    () => {
      console.log(
        `${tag()} leaveStream()`
      );

      socket.emit(
        EVENTS.LEAVE_STREAM,
        {
          streamId,
        }
      );
    };

  const endStream =
    () => {
      console.log(
        `${tag()} endStream()`
      );

      socket.emit(
        EVENTS.END_STREAM,
        {
          streamId,
        }
      );
    };

  /*
   * CAMERA / MIC
   *
   * IMPORTANTE:
   * mismo orden que WEB:
   *
   * emitOffer(offer, to)
   * emitAnswer(answer, to)
   * emitIce(candidate, to)
   */

  const emitOffer =
    (
      offer:
        SessionDescriptionLike,

      to?:
        string
    ) => {
      if (
        !requireTarget(
          to,
          "offer"
        )
      ) {
        return;
      }

      console.log(
        `${tag()} emitOffer`,
        {
          to,

          type:
            offer.type,

          sdpLength:
            offer.sdp
              ?.length ??
            0,
        }
      );

      socket.emit(
        EVENTS.OFFER,
        {
          streamId,
          to,
          offer,
        }
      );
    };

  const emitAnswer =
    (
      answer:
        SessionDescriptionLike,

      to:
        string
    ) => {
      if (
        !requireTarget(
          to,
          "answer"
        )
      ) {
        return;
      }

      console.log(
        `${tag()} emitAnswer`,
        {
          to,

          type:
            answer.type,

          sdpLength:
            answer.sdp
              ?.length ??
            0,
        }
      );

      socket.emit(
        EVENTS.ANSWER,
        {
          streamId,
          to,
          answer,
        }
      );
    };

  const emitIce =
    (
      candidate:
        IceCandidateLike,

      to?:
        string
    ) => {
      if (
        !requireTarget(
          to,
          "ice"
        )
      ) {
        return;
      }

      socket.emit(
        EVENTS.ICE_CANDIDATE,
        {
          streamId,

          to,

          candidate:
            serializeIceCandidate(
              candidate
            ),
        }
      );
    };

  /*
   * REQUESTS
   */

  const requestOffer =
    (
      viewerSocketId:
        string
    ) => {
      socket.emit(
        "request-offer",
        {
          viewerSocketId,
          streamId,
        }
      );
    };

  const requestScreenShare =
    (
      viewerSocketId?:
        string
    ) => {
      socket.emit(
        "request-screen-share",

        viewerSocketId
          ? {
              streamId,
              viewerSocketId,
            }
          : {
              streamId,
            }
      );
    };

  /*
   * SCREEN SHARE
   */

  const emitScreenOffer =
    (
      offer:
        SessionDescriptionLike,

      to?:
        string,

      origin?:
        string
    ) => {
      if (
        !requireTarget(
          to,
          "screen-offer"
        )
      ) {
        return;
      }

      socket.emit(
        "screen-share-offer",
        {
          streamId,
          offer,
          to,
          origin,
        }
      );
    };

  const emitScreenAnswer =
    (
      answer:
        SessionDescriptionLike,

      to?:
        string,

      origin?:
        string
    ) => {
      if (
        !requireTarget(
          to,
          "screen-answer"
        )
      ) {
        return;
      }

      socket.emit(
        "screen-share-answer",
        {
          streamId,
          answer,
          to,
          origin,
        }
      );
    };

  const emitScreenIce =
    (
      candidate:
        IceCandidateLike,

      to?:
        string,

      origin?:
        string
    ) => {
      if (
        !requireTarget(
          to,
          "screen-ice"
        )
      ) {
        return;
      }

      socket.emit(
        "screen-share-ice",
        {
          streamId,
          to,
          origin,

          candidate:
            serializeIceCandidate(
              candidate
            ),
        }
      );
    };

  /*
   * LISTENERS
   *
   * Todos devuelven cleanup exacto.
   * NO socket.off() global.
   */

  const onConnect =
    (
      callback:
        () => void
    ) => {
      const handler =
        () => {
          callback();
        };

      socket.on(
        "connect",
        handler
      );

      return () => {
        socket.off(
          "connect",
          handler
        );
      };
    };

  const onStreamOwner =
    (
      callback:
        (
          data: {
            ownerSocketId?:
              string;
          }
        ) => void
    ) => {
      const handler =
        (
          data: {
            ownerSocketId?:
              string;
          }
        ) => {
          lastOwnerSocketId =
            data
              ?.ownerSocketId;

          console.log(
            `${tag()} stream-owner`,
            {
              ownerSocketId:
                lastOwnerSocketId,
            }
          );

          callback(
            data
          );
        };

      socket.on(
        "stream-owner",
        handler
      );

      return () => {
        socket.off(
          "stream-owner",
          handler
        );
      };
    };

  const onOffer =
    (
      callback:
        (
          payload:
            OfferPayload
        ) => void
    ) => {
      const handler =
        (
          raw:
            any
        ) => {
          const {
            offer,
            from,
          } =
            raw ??
            {};

          console.log(
            `${tag()} onOffer`,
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
            }
          );

          if (
            !offer ||
            !from
          ) {
            console.warn(
              `${tag()} offer inválida`,
              raw
            );

            return;
          }

          callback({
            offer,
            from,
          });
        };

      socket.on(
        EVENTS.OFFER,
        handler
      );

      return () => {
        socket.off(
          EVENTS.OFFER,
          handler
        );
      };
    };

  const onAnswer =
    (
      callback:
        (
          payload:
            AnswerPayload
        ) => void
    ) => {
      const handler =
        (
          raw:
            any
        ) => {
          const from =
            raw?.from;

          const answer =
            raw?.answer ??
            raw;

          if (
            !answer
          ) {
            return;
          }

          console.log(
            `${tag()} onAnswer`,
            {
              from,

              type:
                answer
                  ?.type,
            }
          );

          callback({
            answer,
            from,
          });
        };

      socket.on(
        EVENTS.ANSWER,
        handler
      );

      return () => {
        socket.off(
          EVENTS.ANSWER,
          handler
        );
      };
    };

  const onIce =
    (
      callback:
        (
          payload:
            IcePayload
        ) => void
    ) => {
      const handler =
        (
          raw:
            any
        ) => {
          const {
            from,
            candidate,
          } =
            raw ??
            {};

          if (
            !from ||
            !candidate
          ) {
            return;
          }

          callback({
            from,
            candidate,
          });
        };

      socket.on(
        EVENTS.ICE_CANDIDATE,
        handler
      );

      return () => {
        socket.off(
          EVENTS.ICE_CANDIDATE,
          handler
        );
      };
    };

  const onRequestOffer =
    (
      callback:
        (
          payload:
            ViewerJoinedRequest
        ) => void
    ) => {
      const handler =
        (
          payload:
            ViewerJoinedRequest
        ) => {
          callback(
            payload
          );
        };

      socket.on(
        "request-offer",
        handler
      );

      return () => {
        socket.off(
          "request-offer",
          handler
        );
      };
    };

  const onRequestScreenShare =
    (
      callback:
        (
          payload:
            ViewerJoinedRequest
        ) => void
    ) => {
      const handler =
        (
          payload:
            ViewerJoinedRequest
        ) => {
          callback(
            payload
          );
        };

      socket.on(
        "request-screen-share",
        handler
      );

      return () => {
        socket.off(
          "request-screen-share",
          handler
        );
      };
    };

  const onScreenOffer =
    (
      callback:
        (
          payload:
            ScreenOfferPayload
        ) => void
    ) => {
      const handler =
        (
          raw:
            any
        ) => {
          const {
            offer,
            from,
            origin,
          } =
            raw ??
            {};

          if (
            !offer ||
            !from
          ) {
            return;
          }

          callback({
            offer,
            from,
            origin,
          });
        };

      socket.on(
        "screen-share-offer",
        handler
      );

      return () => {
        socket.off(
          "screen-share-offer",
          handler
        );
      };
    };

  const onScreenAnswer =
    (
      callback:
        (
          payload:
            ScreenAnswerPayload
        ) => void
    ) => {
      const handler =
        (
          raw:
            any
        ) => {
          const answer =
            raw?.answer ??
            raw;

          if (
            !answer
          ) {
            return;
          }

          callback({
            answer,

            from:
              raw?.from,

            origin:
              raw?.origin,
          });
        };

      socket.on(
        "screen-share-answer",
        handler
      );

      return () => {
        socket.off(
          "screen-share-answer",
          handler
        );
      };
    };

  const onScreenIce =
    (
      callback:
        (
          payload:
            ScreenIcePayload
        ) => void
    ) => {
      const handler =
        (
          raw:
            any
        ) => {
          const {
            from,
            candidate,
            origin,
          } =
            raw ??
            {};

          if (
            !from ||
            !candidate
          ) {
            return;
          }

          callback({
            from,
            candidate,
            origin,
          });
        };

      socket.on(
        "screen-share-ice",
        handler
      );

      return () => {
        socket.off(
          "screen-share-ice",
          handler
        );
      };
    };

  const onUpdateViewers =
    (
      callback:
        (
          data: {
            viewers:
              any[];
          }
        ) => void
    ) => {
      const handler =
        (
          data:
            any
        ) => {
          callback({
            viewers:
              Array.isArray(
                data
                  ?.viewers
              )
                ? data
                    .viewers
                : [],
          });
        };

      socket.on(
        EVENTS.UPDATE_VIEWERS,
        handler
      );

      return () => {
        socket.off(
          EVENTS.UPDATE_VIEWERS,
          handler
        );
      };
    };

  const onStreamEnded =
    (
      callback:
        () => void
    ) => {
      const handler =
        () => {
          callback();
        };

      socket.on(
        EVENTS.STREAM_ENDED,
        handler
      );

      return () => {
        socket.off(
          EVENTS.STREAM_ENDED,
          handler
        );
      };
    };

  const onKicked =
    (
      callback:
        () => void
    ) => {
      const handler =
        () => {
          callback();
        };

      socket.on(
        "kicked",
        handler
      );

      return () => {
        socket.off(
          "kicked",
          handler
        );
      };
    };

  const onStreamError =
    (
      callback:
        (
          data: {
            message:
              string;
          }
        ) => void
    ) => {
      const handler =
        (
          data:
            any
        ) => {
          callback({
            message:
              data
                ?.message ??
              "Error en stream",
          });
        };

      socket.on(
        "stream-error",
        handler
      );

      return () => {
        socket.off(
          "stream-error",
          handler
        );
      };
    };

  const onStopScreenShare =
    (
      callback:
        () => void
    ) => {
      const handler =
        () => {
          callback();
        };

      socket.on(
        "stop-screen-share",
        handler
      );

      return () => {
        socket.off(
          "stop-screen-share",
          handler
        );
      };
    };

  const onCurrentStreamState =
    (
      callback:
        (
          data:
            CurrentStreamState
        ) => void
    ) => {
      const handler =
        (
          data:
            CurrentStreamState
        ) => {
          callback(
            data
          );
        };

      socket.on(
        "current-stream-state",
        handler
      );

      return () => {
        socket.off(
          "current-stream-state",
          handler
        );
      };
    };

  return {
    joinStream,
    leaveStream,
    endStream,

    emitOffer,
    emitAnswer,
    emitIce,

    requestOffer,
    requestScreenShare,

    emitScreenOffer,
    emitScreenAnswer,
    emitScreenIce,

    onConnect,
    onStreamOwner,

    onOffer,
    onAnswer,
    onIce,

    onRequestOffer,
    onRequestScreenShare,

    onScreenOffer,
    onScreenAnswer,
    onScreenIce,

    onUpdateViewers,
    onStreamEnded,
    onKicked,
    onStreamError,

    onStopScreenShare,
    onCurrentStreamState,

    setRole,
    getOwnerSocketId,
  };
}
