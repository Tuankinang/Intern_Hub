import cloudinary from '../configs/cloudinary';
import { SubmissionRepository } from '../repositories/submissionRepository';
import { CreateSubmissionDto } from '../validators/submissionValidator';
import { AppError } from '../middlewares/errorMiddleware';
import { CacheService } from './cacheService';

const submissionRepo = new SubmissionRepository();

export class SubmissionService {
  async submit(
    file: Express.Multer.File,
    data: CreateSubmissionDto,
    userId: number
  ) {
    // Upload file từ buffer lên Cloudinary
    try {
      const uploadResult = await new Promise<{ secure_url: string }>(
        (resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: 'internhub/submissions', resource_type: 'auto' },
            (error, result) => {
              if (error || !result) return reject(error);
              resolve(result as { secure_url: string });
            }
          );
          stream.end(file.buffer);
        }
      );

      const submission = await submissionRepo.create({
        fileUrl: uploadResult.secure_url,
        taskId:  data.taskId,
        userId,
        note:    data.note,
      });

      // Xóa cache task để cập nhật Dashboard/TaskList
      await CacheService.delByPattern('tasks:*');

      return submission;
    } catch (err: any) {
      throw new AppError('Lỗi tải tệp lên Cloudinary: ' + err.message, 500);
    }
  }

  async getByTaskId(taskId: number) {
    return submissionRepo.findByTaskId(taskId);
  }

  async getByUserId(userId: number) {
    return submissionRepo.findByUserId(userId);
  }
}

