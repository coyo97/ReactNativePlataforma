import {
  del,
  get,
  post,
  put,
} from "../api";

import getEnvVariables from "../../config/configEnvs";

import * as R from "../routes/streamRoutes";

import type {
  CreateStreamInput,
  CreateStreamResult,
  Stream,
} from "../../types/stream";

const {
  HOST,
  SERVICE,
} = getEnvVariables();

const url = (
  path: string
): string =>
  `${HOST}${SERVICE}${path}`;

export async function listStreams(
  query = ""
): Promise<Stream[]> {
  const response =
    await get<{
      streams?: Stream[];
    }>(
      url(
        `${R.STREAMS}${query}`
      ),
      {}
    );

  return response.streams ?? [];
}

export function listLiveStreams(): Promise<
  Stream[]
> {
  return listStreams(
    "?live=true"
  );
}

export function listEndedStreams(): Promise<
  Stream[]
> {
  return listStreams(
    "?ended=true"
  );
}

export function listAllStreams(): Promise<
  Stream[]
> {
  return listStreams();
}

export function createStream(
  payload:
    CreateStreamInput
): Promise<CreateStreamResult> {
  return post<CreateStreamResult>(
    url(R.STREAMS),
    payload
  );
}

export function stopStream(
  streamId: string
): Promise<{
  message: string;
}> {
  return del<{
    message: string;
  }>(
    url(
      R.STREAM(streamId)
    )
  );
}

export function endStream(
  streamId: string
): Promise<{
  stream: Stream;
}> {
  return put<{
    stream: Stream;
  }>(
    url(
      R.END_STREAM(
        streamId
      )
    ),
    {}
  );
}

export async function joinStream(
  streamId: string,
  accessCode?: string
): Promise<Stream> {
  const response =
    await post<{
      stream: Stream;
    }>(
      url(
        R.JOIN_STREAM(
          streamId
        )
      ),
      {
        accessCode:
          accessCode?.trim() ||
          undefined,
      }
    );

  return response.stream;
}

export async function likeStream(
  streamId: string
): Promise<number> {
  const response =
    await post<{
      likes: number;
    }>(
      url(
        R.LIKE_STREAM(
          streamId
        )
      ),
      {}
    );

  return response.likes;
}

export async function unlikeStream(
  streamId: string
): Promise<number> {
  const response =
    await post<{
      likes: number;
    }>(
      url(
        R.UNLIKE_STREAM(
          streamId
        )
      ),
      {}
    );

  return response.likes;
}

export function registerStreamView(
  streamId: string
): Promise<void> {
  return post<void>(
    url(
      R.VIEW_STREAM(
        streamId
      )
    ),
    {}
  );
}
