'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { GuestGuard } from '@/components/AuthGuard';
import { useAuth } from '@/components/AuthProvider';
import AuthShell from '@/components/AuthShell';

const schema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
type Values = z.infer<typeof schema>;

const field =
  'w-full rounded-lg border border-line bg-panel px-3 py-2.5 text-sm outline-none transition-shadow placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15';

function LoginForm() {
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    try {
      await login(values);
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Something went wrong.',
      });
    }
  };

  return (
    <AuthShell
      title="Log in"
      subtitle="Welcome back. Log in to see your tasks."
      footer={
        <>
          New to TaskFlow?{' '}
          <Link href="/register" className="font-semibold text-accent hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
        {errors.root && (
          <p role="alert" className="rounded-lg bg-high/10 px-3 py-2 text-sm text-high">
            {errors.root.message}
          </p>
        )}

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            aria-invalid={!!errors.email}
            className={field}
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-sm text-high">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            className={field}
            {...register('password')}
          />
          {errors.password && (
            <p className="mt-1 text-sm text-high">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full cursor-pointer rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <GuestGuard>
      <LoginForm />
    </GuestGuard>
  );
}