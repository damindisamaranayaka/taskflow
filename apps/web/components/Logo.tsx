interface Props {
  size?: number;
  onDark?: boolean;
  showWordmark?: boolean;
  className?: string;
}

export default function Logo({
  size = 32,
  onDark = false,
  showWordmark = true,
  className = '',
}: Props) {
  const tile = onDark ? '#ffffff' : 'var(--accent)';
  const mark = onDark ? 'var(--accent)' : '#ffffff';

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={tile} />
        <path
          d="M9 16.5l4.5 4.5L23 10.5"
          stroke={mark}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 25.5c3-1.8 5.5 1.6 8.5 0s4.5-1.2 6-.3"
          stroke={mark}
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight ${onDark ? 'text-white' : 'text-ink'}`}
          style={{ fontSize: size * 0.8 }}
        >
          TaskFlow
        </span>
      )}
    </span>
  );
}