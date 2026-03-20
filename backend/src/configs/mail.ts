import 'dotenv/config';
import { BrevoClient } from '@getbrevo/brevo';


const client = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY!,
});


export const mailSender = {
  email: process.env.MAIL_SENDER_EMAIL || 'no-reply@internhub.com',
  name:  process.env.MAIL_SENDER_NAME || 'InternHub',
};

export default client;
