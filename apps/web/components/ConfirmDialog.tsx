'use client';

import type { Task } from '@/types/task';
import Modal from './Modal';

interface Props {
  task: Task | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  task,
  isDeleting,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal open={task !== null} onClose={onCancel} title="Delete this task?">
      <p className="mt-2 text-sm text-muted">
        &ldquo;{task?.title}&rdquo; will be deleted permanently. This cannot be undone.
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onCancel}
          className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-semibold transition-colors hover:bg-canvas"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={isDeleting}
          className="cursor-pointer rounded-lg bg-high px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-high/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDeleting ? 'Deleting...' : 'Delete task'}
        </button>
      </div>
    </Modal>
  );
}