import { Request, Response, NextFunction } from 'express';

export const errorMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('🔥 [Error]:', err.message || err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Lỗi máy chủ nội bộ';

  res.status(statusCode).json({
    success: false,
    message,
    // Chỉ trả về stack trace trong môi trường development nếu cần
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

// Custom Error Class
export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}
