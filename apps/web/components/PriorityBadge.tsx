import { PRIORITY_LABEL } from '@/lib/constants';
import type { TaskPriority } from '@/types/task';

const DOT: Record<TaskPriority, string> = {
  LOW: 'bg-low',
  MEDIUM: 'bg-medium',
  HIGH: 'bg-high',
};

export default function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-muted">
      <span className={`h-2 w-2 rounded-full ${DOT[priority]}`} />
      {PRIORITY_LABEL[priority]} priority
    </span>
  );
}