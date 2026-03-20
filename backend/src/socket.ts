import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: Server;

export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log('🔌 Một người dùng đã kết nối (Socket.ts):', socket.id);

    socket.on('join-task-thread', ({ taskId, internId }) => {
      const room = `task-${taskId}-intern-${internId}`;
      socket.join(room);
      console.log(`👤 User tham gia phòng task thread: ${room}`);
    });

    socket.on('disconnect', () => {
      console.log('❌ Người dùng đã ngắt kết nối');
    });
  });

  return io;
};

export const getIo = () => {
  if (!io) {
    console.warn('⚠️ Warning: Socket.io chưa được khởi tạo!');
  }
  return io;
};
