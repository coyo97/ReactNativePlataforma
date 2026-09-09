import type {
  RTCPeerConnection,
} from "react-native-webrtc";

import type {
  PeerStore,
} from "../types";

export function createPeerStore():
  PeerStore {
  return {
    perViewer:
      {},

    perStreamer:
      {},

    perViewerScreen:
      {},

    viewerScreens:
      {},
  };
}

export function normalizePeerStore(
  store:
    PeerStore
): PeerStore {
  store.perViewer ??=
    {};

  store.perStreamer ??=
    {};

  store.perViewerScreen ??=
    {};

  store.viewerScreens ??=
    {};

  return store;
}

export function closePeer(
  peer?:
    RTCPeerConnection |
    null
): void {
  if (!peer) {
    return;
  }

  try {
    peer.close();
  } catch {
    // cleanup best effort
  }
}

export function closePeerByKey(
  map:
    Record<
      string,
      RTCPeerConnection
    >,

  key:
    string
): void {
  const peer =
    map[key];

  closePeer(
    peer
  );

  delete map[key];
}

export function closeAllPeers(
  store:
    PeerStore
): void {
  normalizePeerStore(
    store
  );

  closePeer(
    store.publisher
  );

  closePeer(
    store.screenPublisher
  );

  Object
    .values(
      store.perViewer
    )
    .forEach(
      closePeer
    );

  Object
    .values(
      store.perStreamer
    )
    .forEach(
      closePeer
    );

  Object
    .values(
      store.perViewerScreen
    )
    .forEach(
      closePeer
    );

  store.publisher =
    undefined;

  store.screenPublisher =
    undefined;

  store.perViewer =
    {};

  store.perStreamer =
    {};

  store.perViewerScreen =
    {};

  store.viewerScreens =
    {};
}
