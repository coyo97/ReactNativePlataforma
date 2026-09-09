import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type {
  Socket,
} from "socket.io-client";

import {
  createOrUpdateSocket,
} from "../../utils/socket/getSocket";

import {
  useAuthStore,
} from "../../utils/auth/session";

const SocketCtx =
  createContext<
    Socket | null | undefined
  >(
    undefined
  );

type Props = {
  children:
    React.ReactNode;
};

export const SocketProvider:
  React.FC<Props> = ({
    children,
  }) => {
    const token =
      useAuthStore(
        (
          state
        ) =>
          state.token
      );

    const [
      socket,
      setSocket,
    ] =
      useState<
        Socket | null
      >(
        null
      );

    useEffect(() => {
      /*
       * En móvil el token se hidrata
       * después del montaje.
       *
       * A diferencia de la web,
       * NO creamos socket con token null.
       */
      if (!token) {
        console.log(
          "[SOCKET-PROVIDER] esperando token"
        );

        setSocket(
          null
        );

        return;
      }

      /*
       * Exactamente el patrón de la web:
       * obtener/reutilizar el singleton.
       */
      const nextSocket =
        createOrUpdateSocket(
          token
        );

      const onConnect =
        () => {
          console.log(
            "[SOCKET-PROVIDER] CONNECT",
            {
              socketId:
                nextSocket.id,

              connected:
                nextSocket.connected,

              transport:
                nextSocket
                  .io
                  .engine
                  ?.transport
                  ?.name,
            }
          );
        };

      const onDisconnect =
        (
          reason:
            string,

          details?: any
        ) => {
          console.warn(
            "[SOCKET-PROVIDER] DISCONNECT",
            {
              socketId:
                nextSocket.id,

              reason,

              active:
                nextSocket.active,

              message:
                details
                  ?.message,

              description:
                details
                  ?.description,
            }
          );
        };

      const onConnectError =
        (
          error:
            Error
        ) => {
          console.error(
            "[SOCKET-PROVIDER] CONNECT_ERROR",
            {
              name:
                error.name,

              message:
                error.message,

              active:
                nextSocket.active,
            }
          );
        };

      const onReconnectAttempt =
        (
          attempt:
            number
        ) => {
          console.log(
            "[SOCKET-PROVIDER] RECONNECT_ATTEMPT",
            {
              attempt,
            }
          );
        };

      const onReconnect =
        (
          attempt:
            number
        ) => {
          console.log(
            "[SOCKET-PROVIDER] RECONNECT",
            {
              attempt,

              socketId:
                nextSocket.id,

              transport:
                nextSocket
                  .io
                  .engine
                  ?.transport
                  ?.name,
            }
          );
        };

      nextSocket.on(
        "connect",
        onConnect
      );

      nextSocket.on(
        "disconnect",
        onDisconnect
      );

      nextSocket.on(
        "connect_error",
        onConnectError
      );

      nextSocket.io.on(
        "reconnect_attempt",
        onReconnectAttempt
      );

      nextSocket.io.on(
        "reconnect",
        onReconnect
      );

      setSocket(
        nextSocket
      );

      /*
       * IMPORTANTE:
       *
       * Aquí quitamos SOLAMENTE
       * nuestros handlers.
       *
       * NO hacemos disconnect(),
       * porque el socket es singleton
       * y puede seguir siendo utilizado
       * por otros módulos.
       */
      return () => {
        nextSocket.off(
          "connect",
          onConnect
        );

        nextSocket.off(
          "disconnect",
          onDisconnect
        );

        nextSocket.off(
          "connect_error",
          onConnectError
        );

        nextSocket.io.off(
          "reconnect_attempt",
          onReconnectAttempt
        );

        nextSocket.io.off(
          "reconnect",
          onReconnect
        );
      };
    }, [
      token,
    ]);

    return (
      <SocketCtx.Provider
        value={
          socket
        }
      >
        {children}
      </SocketCtx.Provider>
    );
  };

export const useSocket =
  (): Socket | null => {
    const socket =
      useContext(
        SocketCtx
      );

    if (
      socket ===
      undefined
    ) {
      throw new Error(
        "useSocket debe usarse dentro de <SocketProvider>"
      );
    }

    return socket;
  };
