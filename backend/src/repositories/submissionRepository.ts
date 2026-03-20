import { prisma } from '../configs/db';

export class SubmissionRepository {
  async create(data: {
    fileUrl: string;
    taskId: number;
    userId: number;
    note?: string;
  }) {
    return prisma.submission.create({ data });
  }

  async findByTaskId(taskId: number) {
    return prisma.submission.findMany({
      where: { taskId },
      include: { user: { select: { id: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByUserId(userId: number) {
    return prisma.submission.findMany({
      where: { userId },
      include: { 
        task: { 
          select: { id: true, title: true, dueDate: true } 
        } 
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
