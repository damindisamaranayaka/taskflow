import type { Task } from '@/types/task';
import TaskCard from './TaskCard';

interface Props {
  tasks?: Task[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
  hasFilters: boolean;
}

const panel = 'overflow-hidden rounded-xl border border-line bg-panel';

export default function TaskList({
  tasks,
  isLoading,
  error,
  onRetry,
  hasFilters,
}: Props) {
  if (isLoading) {
    return (
      <ul
        className={`${panel} divide-y divide-line`}
        aria-busy="true"
        aria-label="Loading tasks"
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <li key={i} className="flex gap-4 px-5 py-4 motion-safe:animate-pulse">
            <div className="h-5 w-5 shrink-0 rounded-full bg-line" />
            <div className="flex-1 space-y-2.5">
              <div className="h-4 w-2/5 rounded bg-line" />
              <div className="h-3 w-3/5 rounded bg-line/70" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (error) {
    return (
      <div role="alert" className={`${panel} px-6 py-12 text-center`}>
        <p className="font-display text-lg font-semibold">
          Tasks could not be loaded
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
          {error.message}
        </p>
        <button
          onClick={onRetry}
          className="mt-5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div className={`${panel} px-6 py-14 text-center`}>
        <p className="font-display text-lg font-semibold">
          {hasFilters ? 'No tasks match' : 'Nothing on your list yet'}
        </p>
        <p className="mt-1 text-sm text-muted">
          {hasFilters
            ? 'Try a different search, or clear the filters.'
            : 'Tasks you add will show up here.'}
        </p>
      </div>
    );
  }

  return (
    <ul className={`${panel} divide-y divide-line`}>
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </ul>
  );
}