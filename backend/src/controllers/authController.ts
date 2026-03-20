import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';
import { BaseResponse } from '../utils/baseResponse';

const authService = new AuthService();

export class AuthController {
  register = asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.register(req.body);
    res.status(201).json(BaseResponse.success(user, 'Đăng ký thành công'));
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    res.json(BaseResponse.success(result, 'Đăng nhập thành công'));
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json(BaseResponse.error('Refresh token là bắt buộc', 400));
    }
    const tokens = await authService.refresh(refreshToken);
    res.json(BaseResponse.success(tokens, 'Làm mới token thành công'));
  });
}

