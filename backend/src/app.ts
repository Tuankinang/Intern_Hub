import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import router from './routes';
import { loggerMiddleware } from './middlewares/loggerMiddleware';

import { errorMiddleware } from './middlewares/errorMiddleware';

const app = express();

app.use(helmet()); // Bảo mật HTTP headers
app.use(compression()); // Nén dữ liệu phản hồi (Gzip)
app.use(cors());
app.use(express.json());
app.use(loggerMiddleware);

// Health check cho Load Testing
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', router);

// Error Middleware 
app.use(errorMiddleware);

export default app;


