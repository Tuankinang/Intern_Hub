import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { UserRepository } from '../repositories/userRepository';
import { RefreshTokenRepository } from '../repositories/refreshTokenRepository';
import { RegisterDto, LoginDto } from '../validators/authValidator';
import { AppError } from '../middlewares/errorMiddleware';

const userRepo = new UserRepository();
const refreshRepo = new RefreshTokenRepository();

export class AuthService {
  private generateTokens(user: { id: number; email: string; role: string }) {
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: (process.env.JWT_EXPIRES_IN || '1h') as any }
    );

    const jti = crypto.randomUUID();
    const refreshToken = jwt.sign(
      { userId: user.id, jti },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as any }
    );

    return { accessToken, refreshToken };
  }

  async register(data: RegisterDto) {
    const existing = await userRepo.findByEmail(data.email);
    if (existing) {
      throw new AppError('Email đã được sử dụng', 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await userRepo.create({
      email: data.email,
      password: hashedPassword,
      role: data.role as any,
    });

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async login(data: LoginDto) {
    const user = await userRepo.findByEmail(data.email);
    if (!user) {
      throw new AppError('Email hoặc mật khẩu không đúng', 401);
    }

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) {
      throw new AppError('Email hoặc mật khẩu không đúng', 401);
    }

    const tokens = this.generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await refreshRepo.create({
      token: tokens.refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    return { ...tokens, user: { id: user.id, email: user.email, role: user.role } };
  }

  async refresh(refreshToken: string) {
    const tokenData = await refreshRepo.findByToken(refreshToken);

    if (!tokenData || tokenData.isRevoked || tokenData.expiresAt < new Date()) {
      if (tokenData) {
        await refreshRepo.revokeAllUserTokens(tokenData.userId);
      }
      throw new AppError('Refresh token không hợp lệ hoặc đã hết hạn', 401);
    }

    await refreshRepo.revoke(refreshToken);

    const tokens = this.generateTokens({
      id: tokenData.user.id,
      email: tokenData.user.email,
      role: tokenData.user.role,
    });

    await refreshRepo.create({
      token: tokens.refreshToken,
      userId: tokenData.user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return tokens;
  }
}

