import { Worker } from 'bullmq';
import { redisConnection } from '../configs/redis';
import { BrevoClient } from '@getbrevo/brevo';
import { mailSender } from '../configs/mail';
import 'dotenv/config';

// Worker xử lý các jobs trong 'email-queue'
const emailWorker = new Worker(
  'email-queue',
  async (job) => {
    const { to, subject, htmlContent } = job.data;

    console.log(`[Worker] Đang xử lý email tới: ${to}...`);
    
    // Khởi tạo client trực tiếp trong worker để chắc chắn lấy được apiKey từ env
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
      console.error('❌ [Worker] Không tìm thấy BREVO_API_KEY trong process.env!');
      throw new Error('Missing Brevo API Key');
    }

    const client = new BrevoClient({ apiKey });


    try {
      await client.transactionalEmails.sendTransacEmail({
        subject,
        htmlContent,
        sender: mailSender,
        to: [{ email: to }],
      });
      console.log(`✅ [Worker] Đã gửi email thành công tới: ${to}`);
    } catch (error) {
      console.error(`❌ [Worker] Lỗi gửi email tới ${to}:`, error);
      throw error; 
    }
  },
  { connection: redisConnection as any }
);



emailWorker.on('failed', (job, err) => {
  console.error(`⚠️ [Worker] Job ${job?.id} thất bại hoàn toàn sau các lượt thử:`, err.message);
});

export default emailWorker;
