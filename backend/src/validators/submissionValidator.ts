import { z } from 'zod';

export const createSubmissionSchema = z.object({
  taskId: z.coerce
    .number()
    .int('taskId phải là số nguyên')
    .min(1, 'taskId là bắt buộc và phải là số lớn hơn 0'),

  note: z.string().max(500, 'Ghi chú không quá 500 ký tự').optional(),
});

export type CreateSubmissionDto = z.infer<typeof createSubmissionSchema>;