import { Router } from 'express';
import { SubmissionController } from '../controllers/submissionController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleGuard } from '../middlewares/roleGuard';
import { upload } from '../middlewares/uploadMiddleware';

const router = Router();
const ctrl = new SubmissionController();

router.use(authMiddleware);

// Chỉ INTERN mới được nộp bài
router.post('/', roleGuard('INTERN'), upload.single('file'), ctrl.submit);

// Intern lấy lịch sử nộp bài của chính mình
router.get('/me', roleGuard('INTERN'), ctrl.getMySubmissions);

// MENTOR và ADMIN xem bài nộp của từng task
router.get('/task/:taskId', roleGuard('ADMIN', 'MENTOR'), ctrl.getByTask);

export default router;
