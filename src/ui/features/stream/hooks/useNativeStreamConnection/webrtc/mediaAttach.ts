import {
  MediaStream,
} from "react-native-webrtc";

export function resolveTrackEventStream(
  event:
    any,

  currentStream:
    MediaStream | null =
      null
): MediaStream | null {
  /*
   * Caso normal:
   * react-native-webrtc nos entrega
   * event.streams[0].
   */
  const incomingStream =
    event
      ?.streams
      ?.[0] as
      | MediaStream
      | undefined;

  if (
    incomingStream
  ) {
    return incomingStream;
  }

  /*
   * Fallback:
   * algunos eventos pueden traer
   * solamente track.
   */
  const track =
    event?.track;

  if (!track) {
    return currentStream;
  }

  const stream =
    currentStream ??
    new MediaStream();

  const alreadyExists =
    stream
      .getTracks()
      .some(
        (
          existing
        ) =>
          existing.id ===
          track.id
      );

  if (
    !alreadyExists
  ) {
    stream.addTrack(
      track
    );
  }

  return stream;
}

export function streamToUrl(
  stream:
    MediaStream |
    null |
    undefined
): string | null {
  if (!stream) {
    return null;
  }

  try {
    return stream.toURL();
  } catch {
    return null;
  }
}

export function hasVideoTrack(
  stream:
    MediaStream |
    null |
    undefined
): boolean {
  return (
    stream
      ?.getVideoTracks()
      .some(
        track =>
          track.readyState !==
          "ended"
      ) ??
    false
  );
}

export function hasAudioTrack(
  stream:
    MediaStream |
    null |
    undefined
): boolean {
  return (
    stream
      ?.getAudioTracks()
      .some(
        track =>
          track.readyState !==
          "ended"
      ) ??
    false
  );
}

export function stopMediaStream(
  stream:
    MediaStream |
    null |
    undefined
): void {
  if (!stream) {
    return;
  }

  for (
    const track
    of stream.getTracks()
  ) {
    try {
      track.stop();
    } catch {
      // best effort
    }
  }
}
