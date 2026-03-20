import { prisma } from '../configs/db';

export class RefreshTokenRepository {
  async create(data: { token: string; userId: number; expiresAt: Date }) {
    return prisma.refreshToken.create({
      data,
    });
  }

  async findByToken(token: string) {
    return prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });
  }

  async revoke(token: string) {
    return prisma.refreshToken.update({
      where: { token },
      data: { isRevoked: true },
    });
  }

  async revokeAllUserTokens(userId: number) {
    return prisma.refreshToken.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });
  }
}
