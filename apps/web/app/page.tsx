'use client';

import { useTasks } from '@/hooks/useTasks';

export default function Home() {
  const { data, isLoading, error } = useTasks({ limit: 10 });

  if (isLoading) return <p className="p-8">Loading...</p>;
  if (error) return <p className="p-8 text-red-600">{error.message}</p>;

  return (
    <pre className="p-8 text-sm">{JSON.stringify(data, null, 2)}</pre>
  );
}