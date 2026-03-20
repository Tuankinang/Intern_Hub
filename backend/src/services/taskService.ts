import { TaskRepository } from '../repositories/taskRepository';
import { UserRepository } from '../repositories/userRepository';
import { CreateTaskDto, UpdateTaskDto, TaskQueryDto } from '../validators/taskValidator';
import { addEmailJob } from '../queues/emailQueue';
import { CacheService } from './cacheService';
import { AppError } from '../middlewares/errorMiddleware';

const userRepo = new UserRepository();

export class TaskService {
  private taskRepo = new TaskRepository();

  async getAll(query: TaskQueryDto, userId?: number) {
    const cacheKey = `tasks:${userId || 'all'}:${JSON.stringify(query)}`;

    const cachedData = await CacheService.get<any>(cacheKey);
    if (cachedData) {
      console.log('🚀 [Cache] Phản hồi từ Redis');
      return cachedData;
    }

    const result = await this.taskRepo.findAll(query, userId);
    
    // Dynamic overdue check
    const now = new Date();
    result.data = result.data.map((task: any) => {
      // Nếu là Intern và đã có bản nộp bài, đánh dấu là COMPLETED
      const hasSubmission = (task.submissions?.length || 0) > 0;
      if (hasSubmission) {
        return { ...task, status: 'COMPLETED' };
      }

      // Check quá hạn
      if (task.status !== 'COMPLETED' && task.dueDate && new Date(task.dueDate) < now) {
        return { ...task, status: 'OVERDUE' };
      }
      return task;
    });

    await CacheService.set(cacheKey, result, 60); // Giảm cache thời gian xuống để update overdue nhanh hơn
    
    return result;
  }

  async getById(id: number) {
    return this.taskRepo.findById(id);
  }

  async create(data: CreateTaskDto, creatorId: number) {
    const task = await this.taskRepo.create(data, creatorId);
    await CacheService.delByPattern('tasks:*');

    try {
      const interns = await userRepo.findAllByRole('INTERN');
      for (const intern of interns) {
        await addEmailJob({
          to: intern.email,
          subject: '[InternHub] Thách thức mới đang chờ bạn!',
          htmlContent: `
            <h3>Chào mừng bạn đến với thử thách mới!</h3>
            <p><b>Task:</b> ${task.title}</p>
            <p><b>Mô tả:</b> ${task.description || 'N/A'}</p>
          `
        });
      }
    } catch (err) {
      console.error('Queue Error:', err);
    }

    return task;
  }


  async update(id: number, data: UpdateTaskDto) {
    try {
      const updated = await this.taskRepo.update(id, data);
      await CacheService.delByPattern('tasks:*');
      return updated;
    } catch (err: any) {
      throw new AppError('Task không tồn tại hoặc không thể cập nhật', 404);
    }
  }

  async delete(id: number) {
    try {
      const deleted = await this.taskRepo.delete(id);
      await CacheService.delByPattern('tasks:*');
      return deleted;
    } catch (err: any) {
      throw new AppError('Task không tồn tại hoặc không thể xóa', 404);
    }
  }
}



