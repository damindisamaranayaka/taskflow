'use client';

import { useEffect, useState } from 'react';
import { PRIORITY_LABEL, STATUS_LABEL } from '@/lib/constants';
import type { TaskFilters, TaskPriority, TaskStatus } from '@/types/task';

interface Props {
  filters: TaskFilters;
  onChange: (patch: Partial<TaskFilters>) => void;
}

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'dueDate:asc', label: 'Due date (soonest)' },
  { value: 'dueDate:desc', label: 'Due date (latest)' },
  { value: 'priority:desc', label: 'Priority (high first)' },
  { value: 'title:asc', label: 'Title (A to Z)' },
];

const field =
  'w-full rounded-md border border-line bg-card px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20';

export default function FilterBar({ filters, onChange }: Props) {
  const [search, setSearch] = useState(filters.search ?? '');

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== (filters.search ?? '')) {
        onChange({ search: search || undefined, page: 1 });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search, filters.search, onChange]);

  const hasFilters = Boolean(filters.status || filters.priority || filters.search);

  return (
    <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search tasks"
        aria-label="Search tasks"
        className={`${field} sm:col-span-2 lg:col-span-1`}
      />

      <select
        value={filters.status ?? ''}
        onChange={(e) =>
          onChange({
            status: (e.target.value || undefined) as TaskStatus | undefined,
            page: 1,
          })
        }
        aria-label="Filter by status"
        className={field}
      >
        <option value="">All statuses</option>
        {Object.entries(STATUS_LABEL).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <select
        value={filters.priority ?? ''}
        onChange={(e) =>
          onChange({
            priority: (e.target.value || undefined) as TaskPriority | undefined,
            page: 1,
          })
        }
        aria-label="Filter by priority"
        className={field}
      >
        <option value="">All priorities</option>
        {Object.entries(PRIORITY_LABEL).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <select
        value={`${filters.sortBy ?? 'createdAt'}:${filters.order ?? 'desc'}`}
        onChange={(e) => {
          const [sortBy, order] = e.target.value.split(':') as [
            NonNullable<TaskFilters['sortBy']>,
            NonNullable<TaskFilters['order']>,
          ];
          onChange({ sortBy, order, page: 1 });
        }}
        aria-label="Sort tasks"
        className={field}
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button
          onClick={() => {
            setSearch('');
            onChange({
              status: undefined,
              priority: undefined,
              search: undefined,
              page: 1,
            });
          }}
          className="justify-self-start text-sm font-medium text-accent underline-offset-2 hover:underline"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}