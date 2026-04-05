'use client';

import { useState } from 'react';
import { Task } from '@/types/task';
import { toggleTask, deleteTask } from '@/utils/tasks';
import { useToast } from '@/context/ToastContext';
import EditTaskModal from './EditTaskModal';

const PRIORITY_CONFIG: Record<string, { label: string; dot: string; badge: string }> = {
  HIGH:   { label: 'High',   dot: 'bg-red-500',    badge: 'bg-red-500/10 text-red-400 border-red-500/20' },
  MEDIUM: { label: 'Medium', dot: 'bg-amber-400',  badge: 'bg-amber-400/10 text-amber-400 border-amber-400/20' },
  LOW:    { label: 'Low',    dot: 'bg-emerald-500', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
};

function formatDueDate(dateStr: string | null | undefined) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const now = new Date();
  const isOverdue = date < now;
  const formatted = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return { formatted, isOverdue };
}

interface TaskCardProps {
  task: Task;
  onRefresh: () => void;
}

export default function TaskCard({ task, onRefresh }: TaskCardProps) {
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const isDone = task.status === 'DONE';
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.MEDIUM;
  const due = formatDueDate(task.dueDate);

  const handleToggle = async () => {
    try {
      await toggleTask(task.id);
      toast(isDone ? 'Marked as To Do' : 'Task completed! 🎉');
      onRefresh();
    } catch {
      toast('Failed to update task', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask(task.id);
      toast('Task deleted', 'info');
      onRefresh();
    } catch {
      toast('Failed to delete task', 'error');
    }
  };

  return (
    <>
      <div
        className={`group relative flex flex-col gap-3 p-4 rounded-xl border transition-all duration-200 animate-fade-up ${
          isDone
            ? 'opacity-55 hover:opacity-75'
            : 'hover:shadow-md hover:border-indigo-500/40'
        }`}
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        {/* Priority stripe */}
        <div className={`absolute left-0 top-3 bottom-3 w-0.5 rounded-full ${priority.dot}`} />

        {/* Hover actions */}
        <div className="absolute top-2.5 right-2.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setEditOpen(true)}
            title="Edit"
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#818cf8')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            title="Delete"
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#f87171')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>

        {/* Checkbox + Title */}
        <div className="flex items-start gap-3 pl-2 pr-16">
          <button
            onClick={handleToggle}
            className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
              isDone ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-500 hover:border-indigo-400'
            }`}
          >
            {isDone && (
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
          <div className="min-w-0 flex-1">
            <p className={`text-sm font-medium leading-snug ${isDone ? 'line-through' : ''}`}
              style={{ color: isDone ? 'var(--text-muted)' : 'var(--text-primary)' }}
            >
              {task.title}
            </p>
            {task.description && (
              <p className="text-xs mt-0.5 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-2 pl-10 flex-wrap">
          {/* Priority badge */}
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${priority.badge}`}>
            {priority.label}
          </span>

          {/* Status */}
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            isDone ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'
          }`}>
            {task.status}
          </span>

          {/* Due date */}
          {due && (
            <span className={`text-xs flex items-center gap-1 ${due.isOverdue && !isDone ? 'text-red-400' : ''}`}
              style={{ color: due.isOverdue && !isDone ? undefined : 'var(--text-muted)' }}
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {due.isOverdue && !isDone ? 'Overdue · ' : ''}{due.formatted}
            </span>
          )}

          {/* Created date */}
          <span className="text-xs ml-auto" style={{ color: 'var(--text-muted)' }}>
            {new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      {editOpen && (
        <EditTaskModal task={task} onClose={() => setEditOpen(false)} onUpdated={onRefresh} />
      )}
    </>
  );
}
