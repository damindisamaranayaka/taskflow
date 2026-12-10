import type { PaginationMeta } from '@/types/task';

interface Props {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

const btn =
  'rounded-lg border border-line bg-panel px-3.5 py-2 font-semibold transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40';

export default function Pagination({ meta, onPageChange }: Props) {
  if (meta.total === 0) return null;

  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  return (
    <nav
      aria-label="Pagination"
      className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <p className="text-muted">
        {from} to {to} of {meta.total}
      </p>
      <div className="flex items-center gap-2">
        <button
          className={btn}
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
        >
          Previous
        </button>
        <span className="px-1 text-muted tabular-nums">
          {meta.page} / {meta.totalPages}
        </span>
        <button
          className={btn}
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}