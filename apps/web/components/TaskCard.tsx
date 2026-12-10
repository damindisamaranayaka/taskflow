import type { Task, TaskPriority } from '@/types/task';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

const BORDER: Record<TaskPriority, string> = {
  LOW: 'border-l-low',
  MEDIUM: 'border-l-medium',
  HIGH: 'border-l-high',
};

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

  return (
    <li
      className={`rounded-lg border border-l-4 border-line bg-card p-4 ${BORDER[task.priority]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className={`font-medium ${done ? 'text-muted line-through' : ''}`}>
          {task.title}
        </h2>
        <StatusBadge status={task.status} />
      </div>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-sm text-muted">{task.description}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span className={overdue ? 'font-medium text-high' : 'text-muted'}>
            {overdue ? 'Overdue · ' : 'Due '}
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </li>
  );
}