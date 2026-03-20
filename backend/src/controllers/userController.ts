import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { asyncHandler } from '../utils/asyncHandler';

export class UserController {
  private userService = new UserService();

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const users = await this.userService.getAllUsers();
    res.json({
      success: true,
      message: 'Lấy danh sách người dùng thành công',
      data: users,
    });
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.userService.createUser(req.body);
    res.status(201).json({
      success: true,
      message: 'Tạo người dùng thành công',
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    await this.userService.deleteUser(Number(id));
    res.json({
      success: true,
      message: 'Xóa người dùng thành công',
    });
  });
}
