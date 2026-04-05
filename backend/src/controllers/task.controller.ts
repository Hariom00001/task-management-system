import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { z } from 'zod';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  status: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  dueDate: z.string().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1, 'Title cannot be empty').optional(),
  description: z.string().optional(),
  status: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  dueDate: z.string().nullable().optional(),
});

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const { page = 1, limit = 10, status, search, priority } = req.query;
    
    // Pagination params
    let parsedPage = Number(page);
    let parsedLimit = Number(limit);
    if (isNaN(parsedPage) || parsedPage < 1) parsedPage = 1;
    if (isNaN(parsedLimit) || parsedLimit < 1) parsedLimit = 10;

    const skip = (parsedPage - 1) * parsedLimit;

    // Filters
    const whereClause: any = { userId };
    
    if (status && typeof status === 'string') {
      whereClause.status = status;
    }

    if (priority && typeof priority === 'string') {
      whereClause.priority = priority;
    }
    
    if (search && typeof search === 'string') {
      whereClause.title = {
        contains: search
      };
    }

    const tasks = await prisma.task.findMany({
      where: whereClause,
      take: parsedLimit,
      skip,
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.task.count({ where: whereClause });

    res.status(200).json({
      success: true,
      data: {
        tasks,
        pagination: {
          total,
          page: parsedPage,
          pages: Math.ceil(total / parsedLimit)
        }
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const parsed = taskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.issues[0]?.message || 'Invalid input' });
      return;
    }

    const { title, description, status, priority, dueDate } = parsed.data;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || 'TODO',
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        userId
      }
    });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const getTaskById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const taskId = Number(id);
    if (isNaN(taskId)) {
      res.status(400).json({ success: false, error: 'Invalid task ID format' });
      return;
    }

    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId
      }
    });

    if (!task) {
      res.status(404).json({ success: false, error: 'Task not found' });
      return;
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const taskId = Number(id);
    if (isNaN(taskId)) {
      res.status(400).json({ success: false, error: 'Invalid task ID format' });
      return;
    }

    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.issues[0]?.message || 'Invalid input' });
      return;
    }

    // Check ownership
    const existingTask = await prisma.task.findFirst({
      where: { id: taskId, userId }
    });

    if (!existingTask) {
      res.status(404).json({ success: false, error: 'Task not found' });
      return;
    }

    const { dueDate, ...rest } = parsed.data as any;
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        ...rest,
        ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {})
      }
    });

    res.status(200).json({ success: true, data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const toggleTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const taskId = Number(id);
    if (isNaN(taskId)) {
      res.status(400).json({ success: false, error: 'Invalid task ID format' });
      return;
    }

    const task = await prisma.task.findFirst({
      where: { id: taskId, userId }
    });

    if (!task) {
      res.status(404).json({ success: false, error: 'Task not found' });
      return;
    }

    const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { status: newStatus }
    });

    res.status(200).json({ success: true, data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const taskId = Number(id);
    if (isNaN(taskId)) {
      res.status(400).json({ success: false, error: 'Invalid task ID format' });
      return;
    }

    const task = await prisma.task.findFirst({
      where: { id: taskId, userId }
    });

    if (!task) {
      res.status(404).json({ success: false, error: 'Task not found' });
      return;
    }

    await prisma.task.delete({
      where: { id: taskId }
    });

    res.status(200).json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};
