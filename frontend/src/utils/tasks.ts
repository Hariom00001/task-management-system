import api from '@/utils/api';
import { TasksResponse } from '@/types/task';

export const fetchTasks = async (params: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  priority?: string;
}): Promise<{ success: boolean; data: TasksResponse }> => {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);
  if (params.priority) query.set('priority', params.priority);

  const res = await api.get(`/tasks?${query.toString()}`);
  return res.data;
};

export const createTask = async (data: { title: string; description?: string }): Promise<any> => {
  const res = await api.post('/tasks', data);
  return res.data;
};

export const deleteTask = async (id: number): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};

export const toggleTask = async (id: number): Promise<any> => {
  const res = await api.patch(`/tasks/${id}/toggle`);
  return res.data;
};
