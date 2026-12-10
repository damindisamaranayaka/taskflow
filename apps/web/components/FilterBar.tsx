'use client';

import { useEffect, useState } from 'react';
import { PRIORITY_LABEL } from '@/lib/constants';
import type { TaskFilters, TaskPriority } from '@/types/task';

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
  'w-full rounded-lg border border-line bg-panel px-3 py-2.5 text-sm outline-none transition-shadow placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15';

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

  const hasFilters = Boolean(filters.priority || filters.search);

  return (
    <div className="mb-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <svg
            viewBox="0 0 20 20"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="9" cy="9" r="5.5" />
            <path d="M13.5 13.5L17 17" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or description"
            aria-label="Search tasks"
            className={`${field} pl-9`}
          />
        </div>

        <select
          value={filters.priority ?? ''}
          onChange={(e) =>
            onChange({
              priority: (e.target.value || undefined) as TaskPriority | undefined,
              page: 1,
            })
          }
          aria-label="Filter by priority"
          className={`${field} sm:w-44`}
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
          className={`${field} sm:w-52`}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {hasFilters && (
        <button
          onClick={() => {
            setSearch('');
            onChange({ priority: undefined, search: undefined, page: 1 });
          }}
          className="mt-3 text-sm font-semibold text-accent underline-offset-2 hover:underline"
        >
          Clear search and priority
        </button>
      )}
    </div>
  );
}