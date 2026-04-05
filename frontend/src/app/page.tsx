'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Task, PaginationMeta } from '@/types/task';
import { fetchTasks } from '@/utils/tasks';
import api from '@/utils/api';
import { useTheme } from '@/context/ThemeContext';
import TaskCard from '@/components/TaskCard';
import AddTaskModal from '@/components/AddTaskModal';

const STATUS_OPTIONS = [
  { label: 'All',   value: '' },
  { label: 'To Do', value: 'TODO' },
  { label: 'Done',  value: 'DONE' },
];

const PRIORITY_OPTIONS = [
  { label: 'All',    value: '' },
  { label: 'High',   value: 'HIGH' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'Low',    value: 'LOW' },
];

export default function Dashboard() {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({ total: 0, page: 1, pages: 1 });
  const [search, setSearch]   = useState('');
  const [status, setStatus]   = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage]       = useState(1);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadTasks = useCallback(async (p: number, s: string, st: string, pr: string) => {
    setLoading(true);
    try {
      const params: any = { page: p, limit: 9, search: s || undefined, status: st || undefined };
      if (pr) params.priority = pr;
      const res = await fetchTasks(params);
      if (res.success) {
        setTasks(res.data.tasks);
        setPagination(res.data.pagination);
      }
    } catch (err: any) {
      if (err.response?.status === 401) router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (!token) { router.push('/login'); return; }
      const email = localStorage.getItem('userEmail') || '';
      setUserEmail(email);
    }
  }, [router]);

  useEffect(() => {
    loadTasks(page, search, status, priority);
  }, [page, status, priority]); // eslint-disable-line

  // Keyboard shortcut N → new task
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !(e.target as HTMLElement)?.closest('input, textarea')) {
        setShowModal(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSearch = (val: string) => {
    setSearch(val); setPage(1);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => loadTasks(1, val, status, priority), 400);
  };

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await api.post('/auth/logout', { token: refreshToken });
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userEmail');
      router.push('/login');
    }
  };

  const totalDone  = tasks.filter(t => t.status === 'DONE').length;
  const totalTodo  = tasks.filter(t => t.status === 'TODO').length;
  const totalAll   = pagination.total;
  const completePct = totalAll > 0 ? Math.round((tasks.filter(t => t.status === 'DONE').length / tasks.length) * 100) : 0;

  const statCards = [
    { label: 'Total',    value: totalAll,  color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'To Do',    value: totalTodo, color: 'text-amber-400',  bg: 'bg-amber-400/10'  },
    { label: 'Done',     value: totalDone, color: 'text-emerald-400',bg: 'bg-emerald-500/10'},
    { label: 'Progress', value: `${completePct}%`, color: 'text-sky-400', bg: 'bg-sky-500/10' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-40 border-b" style={{ background: 'color-mix(in srgb, var(--bg-base) 80%, transparent)', backdropFilter: 'blur(12px)', borderColor: 'var(--border-subtle)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <span className="font-bold text-base tracking-tight">Task Master</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button onClick={toggle} className="p-2 rounded-lg transition-colors" style={{ color: 'var(--text-secondary)' }} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? (
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              ) : (
                <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z" />
                </svg>
              )}
            </button>

            {/* New Task button */}
            <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors shadow-sm shadow-indigo-500/20">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">New Task</span>
              <kbd className="hidden sm:inline text-xs opacity-50 ml-1 font-mono">N</kbd>
            </button>

            {/* User avatar / profile */}
            <div className="relative">
              <button onClick={() => setProfileOpen(o => !o)} className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-sm font-semibold text-indigo-400 hover:bg-indigo-600/30 transition-colors">
                {userEmail ? userEmail[0].toUpperCase() : 'U'}
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl shadow-xl border p-2 z-50 animate-fade-up" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
                  <div className="px-3 py-2 text-xs" style={{ color: 'var(--text-muted)' }}>Signed in as</div>
                  <div className="px-3 pb-2 text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{userEmail || 'User'}</div>
                  <div className="h-px mx-1 my-1" style={{ background: 'var(--border-subtle)' }} />
                  <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm rounded-lg transition-colors text-red-400 hover:bg-red-500/10">
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* ── Stats row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {statCards.map(s => (
            <div key={s.label} className="rounded-xl p-4 border" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Filters row ── */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1 group">
            <input
              type="text" value={search} onChange={e => handleSearch(e.target.value)}
              placeholder="Search tasks..." 
              className="themed-input transition-all duration-200 pl-4"
            />
          </div>
          {/* Status filter pills */}
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_OPTIONS.map(o => (
              <button key={o.value} onClick={() => { setStatus(o.value); setPage(1); }}
                className={`text-sm px-3.5 py-2 rounded-lg border font-medium transition-all ${
                  status === o.value ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-transparent hover:border-zinc-600'
                }`}
                style={{ color: status === o.value ? undefined : 'var(--text-secondary)', borderColor: status === o.value ? undefined : 'var(--border)' }}
              >
                {o.label}
              </button>
            ))}
            <div className="w-px" style={{ background: 'var(--border)' }} />
            {PRIORITY_OPTIONS.map(o => (
              <button key={o.value} onClick={() => { setPriority(o.value); setPage(1); }}
                className={`text-sm px-3.5 py-2 rounded-lg border font-medium transition-all ${
                  priority === o.value ? 'bg-indigo-600 border-indigo-600 text-white' : ''
                }`}
                style={{ color: priority === o.value ? undefined : 'var(--text-secondary)', borderColor: priority === o.value ? undefined : 'var(--border)' }}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Task Grid ── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3" style={{ color: 'var(--text-muted)' }}>
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
            <p className="text-sm">Loading tasks…</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3" style={{ color: 'var(--text-muted)' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
              <svg className="w-8 h-8" style={{ color: 'var(--border)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>No tasks found</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {search || status || priority ? 'Try adjusting your filters' : 'Press N or click "New Task" to get started'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tasks.map(task => (
              <TaskCard key={task.id} task={task} onRefresh={() => loadTasks(page, search, status, priority)} />
            ))}
          </div>
        )}

        {/* ── Pagination ── */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 text-sm rounded-lg border transition-all disabled:opacity-30"
              style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg-surface)' }}
            >← Prev</button>
            <span className="text-sm px-3" style={{ color: 'var(--text-muted)' }}>Page {pagination.page} / {pagination.pages}</span>
            <button disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 text-sm rounded-lg border transition-all disabled:opacity-30"
              style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg-surface)' }}
            >Next →</button>
          </div>
        )}
      </main>

      {showModal && <AddTaskModal onClose={() => setShowModal(false)} onCreated={() => loadTasks(page, search, status, priority)} />}

      {/* Close profile dropdown when clicking outside */}
      {profileOpen && <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />}
    </div>
  );
}
