import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string('Email phải là chuỗi ký tự')
          .email('Email không đúng định dạng'),
  password: z.string('Mật khẩu phải là chuỗi ký tự')
             .min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  role: z.enum(['INTERN', 'MENTOR', 'ADMIN']).optional(),
});

export const loginSchema = registerSchema;

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto    = z.infer<typeof loginSchema>;
