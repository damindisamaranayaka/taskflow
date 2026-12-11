import { Suspense } from 'react';
import { AuthGuard } from '@/components/AuthGuard';
import TaskDetail from '@/components/TaskDetail';

export default function TaskDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-canvas" aria-busy="true" aria-label="Loading task" />
      }
    >
      <AuthGuard>
        <TaskDetail />
      </AuthGuard>
    </Suspense>
  );
}