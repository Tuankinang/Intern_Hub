import { prisma } from '../configs/db';

export class CommentRepository {
  async create(data: { content: string; taskId: number; userId: number; internId: number }) {
    return prisma.comment.create({
      data,
      include: {
        user: {
          select: { id: true, email: true, role: true }
        }
      }
    });
  }

  async findByTaskId(taskId: number, internId?: number) {
    const where: any = { taskId };
    if (internId) where.internId = internId;

    return prisma.comment.findMany({
      where,
      include: {
        user: {
          select: { id: true, email: true, role: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    });
  }
}
