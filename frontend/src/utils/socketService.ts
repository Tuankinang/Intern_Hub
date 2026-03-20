import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";

class SocketService {
  private socket: Socket | null = null;

  connect() {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        withCredentials: true,
        transports: ["websocket"],
      });

      this.socket.on("connect", () => {

      });
    }
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinTaskThread(taskId: number, internId: number) {
    if (this.socket) {
      this.socket.emit("join-task-thread", { taskId, internId });
    }
  }

  onNewComment(callback: (comment: any) => void) {
    if (this.socket) {
      this.socket.on("new-comment", callback);
    }
  }

  offNewComment() {
    if (this.socket) {
      this.socket.off("new-comment");
    }
  }
}

export const socketService = new SocketService();
export default socketService;
