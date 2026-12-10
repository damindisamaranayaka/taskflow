import { PRIORITY_LABEL } from '@/lib/constants';
import type { TaskPriority } from '@/types/task';

const TONE: Record<TaskPriority, { dot: string; text: string }> = {
  LOW: { dot: 'bg-low', text: 'text-muted' },
  MEDIUM: { dot: 'bg-medium', text: 'text-muted' },
  HIGH: { dot: 'bg-high', text: 'text-high font-medium' },
};

export default function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const tone = TONE[priority];
  return (
    <span className={`inline-flex items-center gap-1.5 ${tone.text}`}>
      <span className={`h-2 w-2 rounded-full ${tone.dot}`} />
      {PRIORITY_LABEL[priority]} priority
    </span>
  );
}