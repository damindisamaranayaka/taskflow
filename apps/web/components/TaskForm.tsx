'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PRIORITY_LABEL, STATUS_LABEL } from '@/lib/constants';
import type { Task, TaskInput } from '@/types/task';

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(100, 'Title must be 100 characters or fewer'),
  description: z.string(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  dueDate: z.string(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  task?: Task;
  isSaving: boolean;
  onSubmit: (input: TaskInput) => void;
  onCancel: () => void;
}

const field =
  'w-full rounded-lg border border-line bg-panel px-3 py-2.5 text-sm outline-none transition-shadow placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15';

export default function TaskForm({ task, isSaving, onSubmit, onCancel }: Props) {
  const editing = Boolean(task);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'PENDING',
      priority: task?.priority ?? 'MEDIUM',
      dueDate: task?.dueDate?.slice(0, 10) ?? '',
    },
  });

  const submit = (values: FormValues) => {
    const description = values.description.trim();
    onSubmit({
      title: values.title,
      status: values.status,
      priority: values.priority,
      description: description || (editing ? null : undefined),
      dueDate: values.dueDate || (editing ? null : undefined),
    });
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="mt-5 space-y-4">
      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-semibold">
          Title
        </label>
        <input
          id="title"
          autoFocus
          placeholder="What needs to be done?"
          aria-invalid={!!errors.title}
          className={field}
          {...register('title')}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-high">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">
          Description <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="description"
          rows={3}
          className={field}
          {...register('description')}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="mb-1.5 block text-sm font-semibold">
            Status
          </label>
          <select id="status" className={field} {...register('status')}>
            {Object.entries(STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="priority" className="mb-1.5 block text-sm font-semibold">
            Priority
          </label>
          <select id="priority" className={field} {...register('priority')}>
            {Object.entries(PRIORITY_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="dueDate" className="mb-1.5 block text-sm font-semibold">
          Due date <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="dueDate" type="date" className={field} {...register('dueDate')} />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-semibold transition-colors hover:bg-canvas"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Saving...' : editing ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  );
}