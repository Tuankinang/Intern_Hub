import { TaskStatus } from '@prisma/client';
import { prisma } from '../configs/db';
import { CreateTaskDto, UpdateTaskDto, TaskQueryDto } from '../validators/taskValidator';

export class TaskRepository {
  async findAll(query: TaskQueryDto, currentUserId?: number) {
    const { page, limit, status, search } = query;
    const skip = (page - 1) * limit;
    const where = {
      ...(status && { status: status as TaskStatus }),
      ...(search && {
        title: { contains: search, mode: 'insensitive' as const },
      }),
    };
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({ 
        where, 
        skip, 
        take: limit, 
        orderBy: { createdAt: 'desc' },
        include: {
          submissions: {
            where: currentUserId ? { userId: currentUserId } : undefined,
            select: { id: true, status: true, createdAt: true }
          },
          _count: {
            select: { submissions: true }
          }
        }
      }),
      prisma.task.count({ where }),
    ]);
    return {
      data: tasks,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async create(data: CreateTaskDto, creatorId: number) {
    return prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        creatorId,
      },
    });
  }

  async update(id: number, data: UpdateTaskDto) {
    return prisma.task.update({
      where: { id },
      data: {
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
    });
  }

  async delete(id: number) {
    return prisma.task.delete({ where: { id } });
  }

  async findById(id: number) {
    return prisma.task.findUnique({ where: { id } });
  }
}
