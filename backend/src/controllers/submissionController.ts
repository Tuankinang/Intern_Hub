import { Response } from 'express';
import { SubmissionService } from '../services/submissionService';
import { AuthRequest } from '../middlewares/authMiddleware';
import { createSubmissionSchema } from '../validators/submissionValidator';
import { asyncHandler } from '../utils/asyncHandler';
import { BaseResponse } from '../utils/baseResponse';
import { AppError } from '../middlewares/errorMiddleware';

const submissionService = new SubmissionService();

export class SubmissionController {
  submit = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.file) {
      throw new AppError('File bài nộp là bắt buộc', 400);
    }

    const data = createSubmissionSchema.parse(req.body);

    // Kiểm tra hạn nộp
    const taskService = require('../services/taskService').TaskService;
    const taskSvc = new taskService();
    const task = await taskSvc.getById(data.taskId);

    if (task?.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED') {
      throw new AppError('Nhiệm vụ này đã quá hạn nộp bài. Bạn không thể nộp bài vào lúc này.', 400);
    }

    const submission = await submissionService.submit(
      req.file,
      data,
      req.user!.userId
    );

    res.status(201).json(BaseResponse.success(submission, 'Nộp bài thành công'));
  });

  getByTask = asyncHandler(async (req: AuthRequest, res: Response) => {
    const taskId = Number(req.params.taskId);
    const submissions = await submissionService.getByTaskId(taskId);
    res.json(BaseResponse.success(submissions, 'Lấy danh sách bài nộp thành công'));
  });

  getMySubmissions = asyncHandler(async (req: AuthRequest, res: Response) => {
    const submissions = await submissionService.getByUserId(req.user!.userId);
    res.json(BaseResponse.success(submissions, 'Lấy lịch sử nộp bài thành công'));
  });
}

