import {
  io,
  type Socket,
} from "socket.io-client";

import getEnvVariables from "../../config/configEnvs";

let socket:
  Socket | null =
    null;

let currentToken:
  string | null =
    null;

function buildSocketBaseUrl(): string {
  const explicit =
    process.env
      .EXPO_PUBLIC_SOCKET_URL
      ?.trim();

  if (explicit) {
    return explicit.replace(
      /\/+$/,
      ""
    );
  }

  const {
    HOST,
    SERVICE,
  } =
    getEnvVariables();

  const cleanHost =
    HOST.replace(
      /\/+$/,
      ""
    );

  const cleanService =
    SERVICE.replace(
      /^\/+/,
      ""
    );

  if (
    /:\s*$/.test(
      cleanHost
    )
  ) {
    const firstSegment =
      cleanService.split(
        "/"
      )[0];

    if (
      /^\d+$/.test(
        firstSegment
      )
    ) {
      return (
        `${cleanHost}${firstSegment}`
      );
    }
  }

  return cleanHost;
}

export function createOrUpdateSocket(
  token:
    string
): Socket {
  const socketUrl =
    buildSocketBaseUrl();

  /*
   * Igual que la web:
   * mismo token => reutilizar
   * exactamente la misma instancia.
   */
  if (
    socket &&
    currentToken ===
      token
  ) {
    console.log(
      "[SOCKET] reutilizar instancia",
      {
        socketId:
          socket.id,

        connected:
          socket.connected,
      }
    );

    return socket;
  }

  /*
   * Si cambió la sesión,
   * cerrar únicamente el socket viejo.
   */
  if (socket) {
    console.log(
      "[SOCKET] token cambió, cerrar socket viejo",
      {
        socketId:
          socket.id,
      }
    );

    socket.disconnect();

    socket =
      null;
  }

  console.log(
    "[SOCKET] crear instancia",
    {
      socketUrl,

      transport:
        "polling",
    }
  );

  /*
   * Configuración alineada con
   * el frontend WEB que funciona.
   */
  socket =
    io(
      socketUrl,
      {
        transports: [
          "polling",
        ],

        extraHeaders: {
          "ngrok-skip-browser-warning":
            "true",
        },

        auth: {
          token,
        },

        /*
         * NO ponemos:
         *
         * autoConnect: false
         * upgrade: false
         *
         * Dejamos el mismo comportamiento
         * que la web.
         */
      }
    );

  currentToken =
    token;

  return socket;
}

export function getCurrentSocket():
  Socket | null {
  return socket;
}

export function disconnectCurrentSocket():
  void {
  if (!socket) {
    return;
  }

  console.log(
    "[SOCKET] disconnectCurrentSocket",
    {
      socketId:
        socket.id,
    }
  );

  socket.disconnect();

  socket =
    null;

  currentToken =
    null;
}
