import { io } from "socket.io-client";

export const socket = io("http://192.168.1.73:3500", {
  autoConnect: false,
  transports: ["websocket"],
});