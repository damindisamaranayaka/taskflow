import type { Task } from '@/types/task';
import PriorityBadge from './PriorityBadge';
import StatusIcon from './StatusIcon';
import Link from 'next/link';

interface Props {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function todayLocal() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

const iconBtn =
  'cursor-pointer rounded-md p-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink';

export default function TaskCard({ task, onToggle, onEdit, onDelete }: Props) {
  const done = task.status === 'COMPLETED';
  const overdue =
    !!task.dueDate && !done && task.dueDate.slice(0, 10) < todayLocal();

  const due = task.dueDate ? (
    overdue ? (
      <span className="rounded bg-high/10 px-1.5 py-0.5 font-medium text-high">
        Was due {formatDate(task.dueDate)}
      </span>
    ) : (
      <span className="text-muted">Due {formatDate(task.dueDate)}</span>
    )
  ) : null;

  return (
    <li className="group flex items-start gap-3 px-4 py-4 transition-colors hover:bg-canvas/60 sm:gap-4 sm:px-5">
      <button
        type="button"
        onClick={() => onToggle(task)}
        aria-label={
          done
            ? `Mark "${task.title}" as pending`
            : `Mark "${task.title}" as completed`
        }
        className="mt-0.5 cursor-pointer rounded-full transition-transform hover:scale-110"
      >
        <StatusIcon status={task.status} />
      </button>

      <div className="min-w-0 flex-1">
        <h2
           className={`font-semibold leading-snug ${
            done ? 'text-muted line-through decoration-muted/50' : ''
           }`}
          >
           <Link href={`/tasks/${task.id}`} className="hover:text-accent hover:underline">
            {task.title}
          </Link>
        </h2>

        {task.description && (
          <p className="mt-0.5 line-clamp-2 text-sm text-muted">
            {task.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:hidden">
          <PriorityBadge priority={task.priority} />
          {due}
        </div>
      </div>

      <div className="hidden shrink-0 flex-col items-end gap-1.5 pt-0.5 text-xs sm:flex">
        <PriorityBadge priority={task.priority} />
        {due}
      </div>

      <div className="flex shrink-0 gap-0.5 sm:opacity-60 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className={iconBtn}
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M13.5 3.5l3 3L7 16H4v-3z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          aria-label={`Delete "${task.title}"`}
          className={`${iconBtn} hover:text-high`}
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10" />
          </svg>
        </button>
      </div>
    </li>
  );
}