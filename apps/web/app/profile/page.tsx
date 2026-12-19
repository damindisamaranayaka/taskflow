'use client';

import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { useAuth } from '@/components/AuthProvider';
import { useTaskCounts } from '@/hooks/useTasks';
import ChangePasswordForm from '@/components/ChangePasswordForm';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function Profile() {
  const { user, logout } = useAuth();
  const { counts, total } = useTaskCounts();

  if (!user) return null;

  const completed = counts.COMPLETED ?? 0;

  const details = [
    { label: 'Name', value: user.name },
    { label: 'Email', value: user.email },
    { label: 'Member since', value: formatDate(user.createdAt) },
    { label: 'Total tasks', value: String(total ?? 0) },
    { label: 'Completed tasks', value: String(completed) },
  ];

  return (
    <>
      <header className="bg-hero text-white">
        <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20">
          <Link
            href="/"
            className="text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            &larr; All tasks
          </Link>
        </div>
      </header>

      <main className="mx-auto -mt-10 w-full max-w-4xl px-4 pb-14 sm:px-6">
        <section className="rounded-xl border border-line bg-panel p-5 sm:p-7">
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent-soft font-display text-xl font-bold text-accent"
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-bold break-words">
                {user.name}
              </h1>
              <p className="text-sm text-muted break-all">{user.email}</p>
            </div>
          </div>

          <dl className="mt-6 grid gap-x-6 gap-y-4 border-t border-line pt-5 text-sm sm:grid-cols-2">
            {details.map((d) => (
              <div key={d.label}>
                <dt className="font-semibold">{d.label}</dt>
                <dd className="mt-0.5 text-muted break-words">{d.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-7 flex justify-end">
            <button
              onClick={logout}
              className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm font-semibold transition-colors hover:bg-canvas"
            >
              Log out
            </button>
          </div>
        </section>

          <section className="mt-5 rounded-xl border border-line bg-panel p-5 sm:p-7">
          <h2 className="font-display text-lg font-bold">Change password</h2>
          <p className="mt-1 text-sm text-muted">
            Use at least 8 characters. You stay logged in on this device.
          </p>
          <ChangePasswordForm />
        </section>
      </main>
    </>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <Profile />
    </AuthGuard>
  );
}