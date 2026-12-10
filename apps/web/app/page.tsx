'use client';

import { useCallback, useState } from 'react';
import FilterBar from '@/components/FilterBar';
import Pagination from '@/components/Pagination';
import StatusTabs from '@/components/StatusTabs';
import TaskList from '@/components/TaskList';
import { useTaskCounts, useTasks } from '@/hooks/useTasks';
import type { TaskFilters } from '@/types/task';

const DEFAULT_FILTERS: TaskFilters = {
  page: 1,
  limit: 8,
  sortBy: 'createdAt',
  order: 'desc',
};

export default function Home() {
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const { data, isLoading, error, refetch } = useTasks(filters);
  const { counts, total } = useTaskCounts();

  const update = useCallback(
    (patch: Partial<TaskFilters>) =>
      setFilters((prev) => ({ ...prev, ...patch })),
    [],
  );

  const hasFilters = Boolean(filters.status || filters.priority || filters.search);
  const completed = counts.COMPLETED ?? 0;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pb-16 pt-10 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pb-20 sm:pt-12">
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              TaskFlow
            </h1>
            <p className="mt-2 text-white/70">Everything you need to get done.</p>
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
          onRetry={() => refetch()}
          hasFilters={hasFilters}
        />

        {data && (
          <Pagination meta={data.meta} onPageChange={(page) => update({ page })} />
        )}
      </main>
    </>
  );
}