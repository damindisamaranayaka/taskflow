import type { Task } from '@/types/task';
import PriorityBadge from './PriorityBadge';
import StatusIcon from './StatusIcon';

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

export default function TaskCard({ task }: { task: Task }) {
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
    <li className="flex items-start gap-3 px-4 py-4 transition-colors hover:bg-canvas/60 sm:gap-4 sm:px-5">
      <div className="pt-0.5">
        <StatusIcon status={task.status} />
      </div>

      <div className="min-w-0 flex-1">
        <h2
          className={`font-semibold leading-snug ${
            done ? 'text-muted line-through decoration-muted/50' : ''
          }`}
        >
          {task.title}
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
    </li>
  );
}