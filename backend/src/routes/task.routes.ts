import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { getTasks, createTask, getTaskById, updateTask, deleteTask, toggleTask } from '../controllers/task.controller';

const router = Router();

// Secure all task routes
router.use(authenticate);

router.get('/', getTasks);
router.post('/', createTask);
router.get('/:id', getTaskById);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/toggle', toggleTask);

export default router;
