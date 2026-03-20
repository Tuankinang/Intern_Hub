import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import './workers/emailWorker';

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);

// Khởi tạo Socket.io từ module riêng biệt
import { initSocket } from './socket';
initSocket(server);

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

