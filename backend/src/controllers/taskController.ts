import { Response } from 'express';
import { TaskService } from '../services/taskService';
import { taskQuerySchema } from '../validators/taskValidator';
import { AuthRequest } from '../middlewares/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';
import { BaseResponse } from '../utils/baseResponse';

const taskService = new TaskService();

export class TaskController {
  getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
    const query = taskQuerySchema.parse({
      page: req.query.page,
      limit: req.query.limit,
      status: req.query.status,
      search: req.query.search,
    });
    const result = await taskService.getAll(query, req.user?.userId);

    // Lưu ý: result ở đây đã bao gồm { data, meta } từ repository
    res.json(BaseResponse.success(result.data, 'Lấy danh sách task thành công'));
  });

  create = asyncHandler(async (req: AuthRequest, res: Response) => {
    const task = await taskService.create(req.body, req.user!.userId);
    res.status(201).json(BaseResponse.success(task, 'Tạo task thành công'));
  });

  update = asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    const task = await taskService.update(id, req.body);
    res.json(BaseResponse.success(task, 'Cập nhật task thành công'));
  });

  delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    const id = Number(req.params.id);
    await taskService.delete(id);
    res.json(BaseResponse.success(null, 'Xóa task thành công'));
  });
}


