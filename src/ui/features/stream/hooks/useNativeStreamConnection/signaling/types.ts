import type {
  Socket,
} from "socket.io-client";

import type {
  IceCandidateLike,
  SessionDescriptionLike,
} from "../types";

export type SocketLike =
  Socket;

export type OfferPayload = {
  offer:
    SessionDescriptionLike;

  from:
    string;
};

export type AnswerPayload = {
  answer:
    SessionDescriptionLike;

  from?:
    string;
};

export type IcePayload = {
  from:
    string;

  candidate:
    IceCandidateLike;
};

export type ScreenOfferPayload = {
  offer:
    SessionDescriptionLike;

  from:
    string;

  origin?:
    string;
};

export type ScreenAnswerPayload = {
  answer:
    SessionDescriptionLike;

  from?:
    string;

  origin?:
    string;
};

export type ScreenIcePayload = {
  from:
    string;

  candidate:
    IceCandidateLike;

  origin?:
    string;
};

export type ViewerJoinedRequest = {
  viewerSocketId:
    string;

  streamId:
    string;
};

export type CurrentStreamState = {
  isSharingScreen?:
    boolean;

  isStreamerMuted?:
    boolean;

  viewersCount?:
    number;

  hasCamera?:
    boolean;

  hasMic?:
    boolean;
};
