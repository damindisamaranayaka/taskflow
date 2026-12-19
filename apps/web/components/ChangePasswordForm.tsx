'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { ApiError, authApi } from '@/lib/api';

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Use at least 8 characters')
      .max(72, 'Use at most 72 characters'),
    confirmPassword: z.string().min(1, 'Please confirm the new password'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: 'New password must be different from the current one',
    path: ['newPassword'],
  });

type FormValues = z.infer<typeof schema>;

const inputClass =
  'mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-accent';

export default function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password changed');
      reset();
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not change the password.';
      if (message.includes('Current password')) {
        setError('currentPassword', { message });
      } else {
        toast.error(message);
      }
    }
  };

  const fields = [
    { name: 'currentPassword', label: 'Current password', auto: 'current-password' },
    { name: 'newPassword', label: 'New password', auto: 'new-password' },
    { name: 'confirmPassword', label: 'Confirm new password', auto: 'new-password' },
  ] as const;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="text-sm font-semibold">
            {f.label}
          </label>
          <input
            id={f.name}
            type="password"
            autoComplete={f.auto}
            aria-invalid={errors[f.name] ? 'true' : 'false'}
            className={inputClass}
            {...register(f.name)}
          />
          {errors[f.name] && (
            <p className="mt-1 text-sm text-red-600">{errors[f.name]?.message}</p>
          )}
        </div>
      ))}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : 'Change password'}
        </button>
      </div>
    </form>
  );
}