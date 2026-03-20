import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validateMiddleware';
import { createTaskSchema, updateTaskSchema } from '../validators/taskValidator';
import { roleGuard } from '../middlewares/roleGuard';

const router = Router();
const taskController = new TaskController();

router.use(authMiddleware);

router.get('/', taskController.getAll);

router.post(
  '/',
  roleGuard('ADMIN', 'MENTOR'),
  validate(createTaskSchema),
  taskController.create
);

router.put(
  '/:id',
  roleGuard('ADMIN', 'MENTOR'),
  validate(updateTaskSchema),
  taskController.update
);

router.delete(
  '/:id',
  roleGuard('ADMIN', 'MENTOR'),
  taskController.delete
);

export default router;

