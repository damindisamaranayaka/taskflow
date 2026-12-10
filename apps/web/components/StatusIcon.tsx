import { STATUS_LABEL } from '@/lib/constants';
import type { TaskStatus } from '@/types/task';

const COLOR: Record<TaskStatus, string> = {
  PENDING: 'text-muted/60',
  IN_PROGRESS: 'text-doing',
  COMPLETED: 'text-done',
};

export default function StatusIcon({ status }: { status: TaskStatus }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`h-5 w-5 shrink-0 ${COLOR[status]}`}
      role="img"
      aria-label={STATUS_LABEL[status]}
    >
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.75" />
      {status === 'IN_PROGRESS' && (
        <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
      )}
      {status === 'COMPLETED' && (
        <>
          <circle cx="10" cy="10" r="9" fill="currentColor" />
          <path
            d="M6.2 10.4l2.5 2.5 5-5.4"
            fill="none"
            stroke="white"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}