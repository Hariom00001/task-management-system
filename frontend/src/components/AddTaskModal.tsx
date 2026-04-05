'use client';

import { useState } from 'react';
import { useToast } from '@/context/ToastContext';
import api from '@/utils/api';

interface AddTaskModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const;

export default function AddTaskModal({ onClose, onCreated }: AddTaskModalProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      await api.post('/tasks', {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        dueDate: dueDate || undefined,
      });
      toast('Task created!');
      onCreated();
      onClose();
    } catch (err: any) {
      toast(err.response?.data?.error || 'Failed to create task', 'error');
    } finally {
      setLoading(false);
    }
  };

  const priorityColors: Record<string, string> = {
    LOW: 'border-emerald-500 bg-emerald-500/10 text-emerald-400',
    MEDIUM: 'border-amber-400 bg-amber-400/10 text-amber-400',
    HIGH: 'border-red-500 bg-red-500/10 text-red-400',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-5 animate-fade-up"
        style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>New Task</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg transition-colors" style={{ color: 'var(--text-muted)' }}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Title *</label>
            <input autoFocus value={title} onChange={e => setTitle(e.target.value)} required placeholder="E.g. Review pull request" className="themed-input" />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Description <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Add details..." className="themed-input resize-none" />
          </div>

          {/* Priority + Due Date row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Priority</label>
              <div className="flex gap-1.5">
                {PRIORITIES.map(p => (
                  <button key={p} type="button" onClick={() => setPriority(p)}
                    className={`flex-1 text-xs py-1.5 rounded-lg border font-medium transition-all
                      ${priority === p ? priorityColors[p] : 'border-transparent text-zinc-500 hover:border-zinc-600'}`}
                  >
                    {p[0] + p.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Due Date</label>
              <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="themed-input" />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 text-sm rounded-lg border transition-colors" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium transition-colors">
              {loading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
