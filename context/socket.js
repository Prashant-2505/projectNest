'use client';
import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    let active = true;
    let connection = null;

    const initSocket = async () => {
      try {
        await fetch("/api/socket");
      } catch {
        // Ignore if endpoint unavailable during static/offline preview
        return;
      }

      if (!active) return;

      connection = io({
        reconnectionAttempts: 5,
        reconnectionDelay: 1500,
      });

      setSocket(connection);
    };

    initSocket();

    return () => {
      active = false;
      if (connection) {
        connection.disconnect();
      }
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};
