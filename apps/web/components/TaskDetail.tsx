'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import ConfirmDialog from '@/components/ConfirmDialog';
import Modal from '@/components/Modal';
import PriorityBadge from '@/components/PriorityBadge';
import StatusIcon from '@/components/StatusIcon';
import TaskForm from '@/components/TaskForm';
import {
  useDeleteTask,
  useTask,
  useUpdateTask,
  useUpdateTaskStatus,
} from '@/hooks/useTasks';
import { ApiError } from '@/lib/api';
import { STATUS_LABEL } from '@/lib/constants';
import type { TaskInput } from '@/types/task';

const panel = 'rounded-xl border border-line bg-panel';
const btn =
  'cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-semibold transition-colors hover:bg-canvas';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export default function TaskDetail()  {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: task, isLoading, error, refetch } = useTask(id);
  const updateTask = useUpdateTask();
  const updateStatus = useUpdateTaskStatus();
  const deleteTask = useDeleteTask();

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const notFound =
    error instanceof ApiError && (error.status === 404 || error.status === 400);

  const back = (
    <Link
      href="/"
      className="text-sm font-medium text-white/70 transition-colors hover:text-white"
    >
      &larr; All tasks
    </Link>
  );

  const handleSubmit = (input: TaskInput) => {
    if (!task) return;
    updateTask.mutate(
      { id: task.id, input },
      { onSuccess: () => setEditing(false) },
    );
  };

  const handleToggle = () => {
    if (!task) return;
    updateStatus.mutate({
      id: task.id,
      status: task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED',
    });
  };

  const handleDelete = () => {
    if (!task) return;
    deleteTask.mutate(task.id, { onSuccess: () => router.push('/') });
  };

  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20">
          {back}
        </div>
      </header>

      <main className="mx-auto -mt-10 w-full max-w-4xl px-4 pb-14 sm:px-6">
        {isLoading && (
          <div className={`${panel} space-y-4 p-6 motion-safe:animate-pulse`} aria-busy="true">
            <div className="h-6 w-1/2 rounded bg-line" />
            <div className="h-4 w-full rounded bg-line/70" />
            <div className="h-4 w-2/3 rounded bg-line/70" />
          </div>
        )}

        {notFound && (
          <div role="alert" className={`${panel} px-6 py-14 text-center`}>
            <p className="font-display text-lg font-semibold">Task not found</p>
            <p className="mt-1 text-sm text-muted">
              It may have been deleted, or the link is wrong.
            </p>
            <Link
              href="/"
              className="mt-5 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90"
            >
              Back to all tasks
            </Link>
          </div>
        )}

        {error && !notFound && (
          <div role="alert" className={`${panel} px-6 py-14 text-center`}>
            <p className="font-display text-lg font-semibold">
              Task could not be loaded
            </p>
            <p className="mt-1 text-sm text-muted">{error.message}</p>
            <button
              onClick={() => refetch()}
              className="mt-5 cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90"
            >
              Try again
            </button>
          </div>
        )}

        {task && (
          <article className={`${panel} p-5 sm:p-7`}>
            <div className="flex items-start gap-4">
              <button
                type="button"
                onClick={handleToggle}
                aria-label={
                  task.status === 'COMPLETED'
                    ? 'Mark as pending'
                    : 'Mark as completed'
                }
                className="mt-1 cursor-pointer rounded-full transition-transform hover:scale-110"
              >
                <StatusIcon status={task.status} />
              </button>
              <div className="min-w-0 flex-1">
                <h1
                  className={`font-display text-2xl font-bold leading-snug break-words ${
                    task.status === 'COMPLETED' ? 'text-muted line-through' : ''
                  }`}
                >
                  {task.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                  <span className="font-medium">{STATUS_LABEL[task.status]}</span>
                  <PriorityBadge priority={task.priority} />
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-semibold">Description</h2>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted">
                {task.description || 'No description added.'}
              </p>
            </div>

            <dl className="mt-6 grid gap-4 border-t border-line pt-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-semibold">Due date</dt>
                <dd className="mt-0.5 text-muted">
                  {task.dueDate ? formatDate(task.dueDate) : 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Created</dt>
                <dd className="mt-0.5 text-muted">{formatDateTime(task.createdAt)}</dd>
              </div>
              <div>
                <dt className="font-semibold">Last updated</dt>
                <dd className="mt-0.5 text-muted">{formatDateTime(task.updatedAt)}</dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap justify-end gap-3">
              <button onClick={() => setConfirmDelete(true)} className={`${btn} text-high`}>
                Delete
              </button>
              <button
                onClick={() => setEditing(true)}
                className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
              >
                Edit task
              </button>
            </div>
          </article>
        )}
      </main>

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit task">
        <TaskForm
          task={task}
          isSaving={updateTask.isPending}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(false)}
        />
      </Modal>

      <ConfirmDialog
        task={confirmDelete ? (task ?? null) : null}
        isDeleting={deleteTask.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}