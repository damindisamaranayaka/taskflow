import type { Task } from '@/types/task';
import TaskCard from './TaskCard';

interface Props {
  tasks?: Task[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
  hasFilters: boolean;
}

export default function TaskList({
  tasks,
  isLoading,
  error,
  onRetry,
  hasFilters,
}: Props) {
  if (isLoading) {
    return (
      <ul className="space-y-3" aria-busy="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <li
            key={i}
            className="h-24 animate-pulse rounded-lg border border-line bg-card"
          />
        ))}
      </ul>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-high/30 bg-high/5 p-6 text-center"
      >
        <p className="font-medium text-high">Could not load tasks</p>
        <p className="mt-1 text-sm text-muted">{error.message}</p>
        <button
          onClick={onRetry}
          className="mt-4 rounded-md border border-line bg-card px-4 py-2 text-sm font-medium hover:bg-paper"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line p-10 text-center">
        <p className="font-medium">
          {hasFilters ? 'No tasks match your filters' : 'No tasks yet'}
        </p>
        <p className="mt-1 text-sm text-muted">
          {hasFilters
            ? 'Try changing or clearing the filters.'
            : 'Tasks you create will appear here.'}
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </ul>
  );
}