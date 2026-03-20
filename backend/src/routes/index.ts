import { Router } from 'express';
import taskRouter from './taskRoute';
import authRouter from './authRoute';
import submissionRouter from './submissionRoute';
import commentRouter from './commentRoute';
import userRoutes from './userRoute'; 

const router = Router();

router.use('/tasks', taskRouter);
router.use('/auth', authRouter);
router.use('/submissions', submissionRouter);
router.use('/comments', commentRouter);
router.use('/users', userRoutes); 

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

export default router;
