import { BASE_URL } from "./api";
import { io } from "socket.io-client";

export const socket = io(BASE_URL);