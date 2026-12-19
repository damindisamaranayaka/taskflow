'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { useAuth } from '@/components/AuthProvider';
import ConfirmDialog from '@/components/ConfirmDialog';
import FilterBar from '@/components/FilterBar';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import StatusTabs from '@/components/StatusTabs';
import TaskForm from '@/components/TaskForm';
import TaskList from '@/components/TaskList';
import {
  useCreateTask,
  useDeleteTask,
  useTaskCounts,
  useTasks,
  useUpdateTask,
  useUpdateTaskStatus,
} from '@/hooks/useTasks';
import type { Task, TaskFilters, TaskInput } from '@/types/task';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';

const DEFAULT_FILTERS: TaskFilters = {
  page: 1,
  limit: 8,
  sortBy: 'createdAt',
  order: 'desc',
};

function Dashboard() {
  const { user, logout } = useAuth();
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [editing, setEditing] = useState<Task | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);

  const { data, isLoading, error, refetch } = useTasks(filters);
  const { counts, total } = useTaskCounts();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const updateStatus = useUpdateTaskStatus();
  const deleteTask = useDeleteTask();

  const update = useCallback(
    (patch: Partial<TaskFilters>) =>
      setFilters((prev) => ({ ...prev, ...patch })),
    [],
  );

  // If the current page will become empty (its last task is removed),
  // go back one page.
  const stepBackIfLastOnPage = () => {
    const page = filters.page ?? 1;
    if (page > 1 && data?.data.length === 1) {
      update({ page: page - 1 });
    }
  };

  const editingTask = editing && editing !== 'new' ? editing : undefined;
  const closeForm = () => setEditing(null);

  const handleSubmit = (input: TaskInput) => {
    if (editingTask) {
      updateTask.mutate(
        { id: editingTask.id, input },
        {
          onSuccess: () => {
            closeForm();
            // Move to the tab of the new status if the task left the current tab.
            if (filters.status && input.status && input.status !== filters.status) {
              update({ status: input.status, page: 1 });
            }
          },
        },
      );
    } else {
      createTask.mutate(input, { onSuccess: closeForm });
    }
  };

  const handleToggle = (task: Task) =>
    updateStatus.mutate(
      {
        id: task.id,
        status: task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED',
      },
      {
        // In a status tab, toggling moves the task out of that tab.
        onSuccess: () => {
          if (filters.status) stepBackIfLastOnPage();
        },
      },
    );

  const handleDelete = () => {
    if (!deleting) return;
    deleteTask.mutate(deleting.id, {
      onSuccess: () => {
        setDeleting(null);
        stepBackIfLastOnPage();
      },
    });
  };

  const hasFilters = Boolean(filters.status || filters.priority || filters.search);
  const completed = counts.COMPLETED ?? 0;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <>

        <header className="bg-hero text-white">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-end gap-3 px-4 pt-4 text-sm sm:px-6">
          <ThemeToggle onDark />
        <Link
          href="/profile"
          className="text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
          {user?.name}
        </Link>
          <button
            onClick={logout}
            className="cursor-pointer rounded-md border border-white/25 px-3 py-1 font-medium transition-colors hover:bg-white/10"
          >
            Log out
          </button>
        </div>

        <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pb-14 pt-3 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pb-16 sm:pt-4">
          <div>
          <h1>
          <Logo size={44} onDark />
            </h1>
            <p className="mt-1 text-white/70">Everything you need to get done.</p>
            <button
              onClick={() => setEditing('new')}
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-hero transition-colors hover:bg-white/90"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M10 4v12M4 10h12" />
              </svg>
              New task
            </button>
          </div>

          {total !== undefined && (
            <div className="w-full sm:w-64">
              <p className="flex items-baseline justify-between text-sm">
                <span className="text-white/70">Completed</span>
                <span className="font-semibold tabular-nums">
                  {completed} of {total}
                </span>
              </p>
              <div
                role="progressbar"
                aria-label="Completed tasks"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className="mt-2 h-2 overflow-hidden rounded-full bg-white/15"
              >
                <div
                  className="h-full rounded-full bg-done transition-[width] duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto -mt-10 w-full max-w-4xl px-4 pb-14 sm:px-6">
        <section className="mb-5 rounded-xl border border-line bg-panel px-4 pt-1 sm:px-5">
          <StatusTabs
            active={filters.status}
            counts={counts}
            total={total}
            onSelect={(status) => update({ status, page: 1 })}
          />
          <FilterBar filters={filters} onChange={update} />
        </section>

        <TaskList
          tasks={data?.data}
          isLoading={isLoading}
          error={error}
          hasFilters={hasFilters}
          onRetry={() => refetch()}
          onCreate={() => setEditing('new')}
          onToggle={handleToggle}
          onEdit={setEditing}
          onDelete={setDeleting}
        />

        {data && (
          <Pagination meta={data.meta} onPageChange={(page) => update({ page })} />
        )}
      </main>

      <Modal
        open={editing !== null}
        onClose={closeForm}
        title={editingTask ? 'Edit task' : 'New task'}
      >
        <TaskForm
          task={editingTask}
          isSaving={createTask.isPending || updateTask.isPending}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmDialog
        task={deleting}
        isDeleting={deleteTask.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

export default function Home() {
  return (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  );
}