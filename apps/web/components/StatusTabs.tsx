'use client';

import { STATUS_LABEL } from '@/lib/constants';
import type { TaskStatus } from '@/types/task';

interface Props {
  active?: TaskStatus;
  counts: Partial<Record<TaskStatus, number>>;
  total?: number;
  onSelect: (status?: TaskStatus) => void;
}

const TABS: { value?: TaskStatus; label: string }[] = [
  { value: undefined, label: 'All' },
  { value: 'PENDING', label: STATUS_LABEL.PENDING },
  { value: 'IN_PROGRESS', label: STATUS_LABEL.IN_PROGRESS },
  { value: 'COMPLETED', label: STATUS_LABEL.COMPLETED },
];

export default function StatusTabs({ active, counts, total, onSelect }: Props) {
  return (
    <div
      role="group"
      aria-label="Filter by status"
      className="mb-5 flex overflow-x-auto"
    >
      {TABS.map((tab) => {
        const selected = tab.value === active;
        const count = tab.value ? counts[tab.value] : total;
        return (
          <button
            key={tab.label}
            aria-pressed={selected}
            onClick={() => onSelect(tab.value)}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold transition-colors sm:px-4 ${
              selected
                ? 'border-accent text-accent'
                : 'border-line text-muted hover:text-ink'
            }`}
          >
            {tab.label}
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                selected ? 'bg-accent-soft text-accent' : 'bg-line/70 text-muted'
              }`}
            >
              {count ?? '-'}
            </span>
          </button>
        );
      })}
      <div className="flex-1 border-b-2 border-line" />
    </div>
  );
}