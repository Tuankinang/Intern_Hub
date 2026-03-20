import { Router } from 'express';
import { CommentController } from '../controllers/commentController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
const ctrl = new CommentController();

router.use(authMiddleware);

router.post('/', ctrl.addComment);
router.get('/task/:taskId', ctrl.getCommentsByTask);

export default router;
