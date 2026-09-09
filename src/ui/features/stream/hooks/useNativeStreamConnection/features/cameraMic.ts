import {
  mediaDevices,
  type MediaStream,
} from "react-native-webrtc";

export async function startPublisherMedia():
  Promise<MediaStream> {
  const stream =
    await mediaDevices.getUserMedia({
      video:
        true,

      audio:
        true,
    });

  return stream as MediaStream;
}

export async function startViewerMic():
  Promise<MediaStream> {
  const stream =
    await mediaDevices.getUserMedia({
      audio:
        true,

      video:
        false,
    });

  return stream as MediaStream;
}

export function stopTracks(
  stream?:
    MediaStream |
    null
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
      // cleanup best effort
    }
  }
}
