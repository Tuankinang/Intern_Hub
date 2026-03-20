import { Queue } from 'bullmq';
import { redisConnection } from '../configs/redis';

export const emailQueue = new Queue('email-queue', {
  connection: redisConnection as any,
});

export const addEmailJob = async (data: {
  to: string;
  subject: string;
  htmlContent: string;
}) => {
  await emailQueue.add('send-email', data, {
    attempts: 3, // Thử lại tối đa 3 lần nếu lỗi
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
  });
};
