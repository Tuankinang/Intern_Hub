import { prisma } from '../configs/db';

export class UserRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async findAll() {
    return prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: number) {
    return prisma.user.findUnique({ where: { id } });
  }

  async findAllByRole(role: 'INTERN' | 'MENTOR' | 'ADMIN') {
    return prisma.user.findMany({ where: { role } });
  }

  async create(data: { email: string; password: string; role?: string }) {
    return prisma.user.create({ data: data as any });
  }

  async delete(id: number) {
    return prisma.user.delete({ where: { id } });
  }
}

