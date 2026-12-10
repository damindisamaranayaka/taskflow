import { STATUS_LABEL } from '@/lib/constants';
import type { TaskStatus } from '@/types/task';

const STYLE: Record<TaskStatus, string> = {
  PENDING: 'border-stone-300 bg-stone-100 text-stone-700',
  IN_PROGRESS: 'border-amber-200 bg-amber-50 text-amber-800',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

export default function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLE[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}