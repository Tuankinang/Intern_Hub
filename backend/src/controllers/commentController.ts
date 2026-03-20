import { Response } from 'express';
import { CommentService } from '../services/commentService';
import { AuthRequest } from '../middlewares/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import { BaseResponse } from '../utils/baseResponse';
import { z } from 'zod';

import { prisma } from '../configs/db';
import { AppError } from '../middlewares/errorMiddleware';

const commentService = new CommentService();

const createCommentSchema = z.object({
  content: z.string().min(1, 'Nội dung không được để trống'),
  taskId: z.number(),
  internId: z.number()
});

export class CommentController {
  addComment = asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = createCommentSchema.parse(req.body);
    const userId = req.user!.userId;
    const role = req.user!.role;

    // Kiểm tra xem intern đã nộp bài chưa
    const submission = await prisma.submission.findFirst({
      where: {
        taskId: data.taskId,
        userId: data.internId
      }
    });

    if (!submission) {
      throw new AppError('Intern chưa nộp bài của nhiệm vụ này nên không thể nhận xét', 400);
    }

    // Nếu người gửi là INTERN, họ chỉ có thể gửi vào thread của chính mình
    if (role === 'INTERN' && userId !== data.internId) {
      throw new AppError('Bạn không có quyền nhận xét vào bài nộp của người khác', 403);
    }

    const comment = await commentService.addComment(
      data.content,
      data.taskId,
      userId,
      data.internId
    );

    // Phát sự kiện realtime tới phòng RIÊNG của task-intern này
    const { getIo } = require('../socket');
    const io = getIo();
    if (io) {
      io.to(`task-${data.taskId}-intern-${data.internId}`).emit('new-comment', comment);
    }

    res.status(201).json(BaseResponse.success(comment, 'Gửi nhận xét thành công'));
  });

  getCommentsByTask = asyncHandler(async (req: AuthRequest, res: Response) => {
    const taskId = Number(req.params.taskId);
    const internId = req.query.internId ? Number(req.query.internId) : undefined;
    const userId = req.user!.userId;
    const role = req.user!.role;

    // Bảo mật: Intern chỉ xem được thread của chính mình
    let effectiveInternId = internId;
    if (role === 'INTERN') {
      effectiveInternId = userId;
    }

    const comments = await commentService.getCommentsByTask(taskId, effectiveInternId);
    res.json(BaseResponse.success(comments, 'Lấy danh sách nhận xét thành công'));
  });
}
