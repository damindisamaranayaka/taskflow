'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { GuestGuard } from '@/components/AuthGuard';
import { useAuth } from '@/components/AuthProvider';
import AuthShell from '@/components/AuthShell';

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be 100 characters or fewer'),
  email: z.email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be 72 characters or fewer'),
});
type Values = z.infer<typeof schema>;

const field =
  'w-full rounded-lg border border-line bg-panel px-3 py-2.5 text-sm outline-none transition-shadow placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15';

function RegisterForm() {
  const { register: signUp } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    try {
      await signUp(values);
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Something went wrong.',
      });
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Your tasks stay private to your account."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-accent hover:underline">
            Log in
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
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">
            Name
          </label>
          <input
            id="name"
            autoComplete="name"
            autoFocus
            aria-invalid={!!errors.name}
            className={field}
            {...register('name')}
          />
          {errors.name && <p className="mt-1 text-sm text-high">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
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
            autoComplete="new-password"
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
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <GuestGuard>
      <RegisterForm />
    </GuestGuard>
  );
}