import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';

/**
 * roleGuard(...roles) — Kiểm tra role của user sau khi đã authMiddleware
 * Dùng: roleGuard('ADMIN', 'MENTOR')
 * 403 Forbidden: đã đăng nhập nhưng không đủ quyền
 */
export const roleGuard = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const userRole = req.user?.role;

    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: 'Bạn không có quyền thực hiện hành động này',
      });
    }

    next();
  };
};
