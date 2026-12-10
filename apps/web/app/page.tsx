'use client';

import { useCallback, useState } from 'react';
import FilterBar from '@/components/FilterBar';
import Pagination from '@/components/Pagination';
import TaskList from '@/components/TaskList';
import { useTasks } from '@/hooks/useTasks';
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

  const update = useCallback(
    (patch: Partial<TaskFilters>) =>
      setFilters((prev) => ({ ...prev, ...patch })),
    [],
  );

  const hasFilters = Boolean(filters.status || filters.priority || filters.search);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex items-end justify-between border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">TaskFlow</h1>
          <p className="text-sm text-muted">Keep track of what needs doing.</p>
        </div>
        {data && (
          <p className="text-sm text-muted">
            {data.meta.total} {data.meta.total === 1 ? 'task' : 'tasks'}
          </p>
        )}
      </header>

      <FilterBar filters={filters} onChange={update} />

      <TaskList
        tasks={data?.data}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        hasFilters={hasFilters}
      />

      {data && (
        <Pagination
          meta={data.meta}
          onPageChange={(page) => update({ page })}
        />
      )}
    </main>
  );
}