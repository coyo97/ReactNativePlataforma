import {
  RTCIceCandidate,
  type RTCPeerConnection,
} from "react-native-webrtc";

import type {
  IceCandidateLike,
} from "../types";

/*
 * Cola por PeerConnection.
 *
 * Equivale a pc.__iceQ de la web,
 * pero sin modificar internamente
 * el objeto RTCPeerConnection.
 */
const pendingIce =
  new WeakMap<
    RTCPeerConnection,
    IceCandidateLike[]
  >();

function getQueue(
  peer:
    RTCPeerConnection
): IceCandidateLike[] {
  let queue =
    pendingIce.get(
      peer
    );

  if (!queue) {
    queue =
      [];

    pendingIce.set(
      peer,
      queue
    );
  }

  return queue;
}

export async function safeAddIce(
  peer:
    RTCPeerConnection,

  candidate:
    IceCandidateLike
): Promise<void> {
  try {
    const remoteDescription =
      (
        peer as any
      ).remoteDescription;

    if (
      !remoteDescription
    ) {
      getQueue(
        peer
      ).push(
        candidate
      );

      console.log(
        "[STREAM][ICE] candidato en cola",
        {
          queueSize:
            getQueue(
              peer
            ).length,
        }
      );

      return;
    }

    await peer
      .addIceCandidate(
        new RTCIceCandidate(
          candidate as any
        )
      );
  } catch (
    error
  ) {
    console.warn(
      "[STREAM][ICE] safeAddIce error",
      error
    );
  }
}

export async function flushQueuedIce(
  peer:
    RTCPeerConnection
): Promise<void> {
  const queue =
    pendingIce.get(
      peer
    );

  if (
    !queue ||
    queue.length ===
      0
  ) {
    return;
  }

  console.log(
    "[STREAM][ICE] flush",
    {
      count:
        queue.length,
    }
  );

  const candidates =
    queue.splice(
      0
    );

  for (
    const candidate
    of candidates
  ) {
    try {
      await peer
        .addIceCandidate(
          new RTCIceCandidate(
            candidate as any
          )
        );
    } catch (
      error
    ) {
      console.warn(
        "[STREAM][ICE] flush candidate error",
        error
      );
    }
  }

  pendingIce.delete(
    peer
  );
}

export function clearQueuedIce(
  peer:
    RTCPeerConnection
): void {
  pendingIce.delete(
    peer
  );
}
