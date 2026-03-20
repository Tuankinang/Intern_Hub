import { UserRepository } from '../repositories/userRepository';
import bcrypt from 'bcryptjs';
import { AppError } from '../middlewares/errorMiddleware';

export class UserService {
  private userRepo = new UserRepository();

  async getAllUsers() {
    return this.userRepo.findAll();
  }

  async createUser(data: { email: string; password: string; role: any }) {
    const existing = await this.userRepo.findByEmail(data.email);
    if (existing) {
      throw new AppError('Email đã tồn tại', 400);
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    return this.userRepo.create({
      ...data,
      password: hashedPassword,
    });
  }

  async deleteUser(id: number) {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new AppError('Người dùng không tồn tại', 404);
    }

    // Không cho phép Admin tự xóa chính mình (tùy chọn bảo mật)
    // Nhưng controller sẽ truyền ID vào, ở đây cứ xóa theo yêu cầu
    return this.userRepo.delete(id);
  }
}
