import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z
    .string('Tiêu đề phải là chuỗi ký tự')
    .min(3, 'Tiêu đề phải có ít nhất 3 ký tự')
    .max(100, 'Tiêu đề không được vượt quá 100 ký tự'),

  description: z
    .string('Mô tả phải là chuỗi ký tự')
    .max(500, 'Mô tả không được vượt quá 500 ký tự')
    .optional(),

  dueDate: z
    .string('Ngày hết hạn phải là chuỗi ký tự')
    .datetime('Ngày hết hạn không đúng định dạng (ISO 8601)')
    .optional(),
});

// .partial() biến tất cả fields thành optional — dùng cho update
export const updateTaskSchema = createTaskSchema.partial();

export const taskQuerySchema = z.object({
  page:   z.coerce.number().min(1).default(1),
  limit:  z.coerce.number().min(1).max(100).default(10),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']).optional(),
  search: z.string().optional(),
});

export type TaskQueryDto = z.infer<typeof taskQuerySchema>;
export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
