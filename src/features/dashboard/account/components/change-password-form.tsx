'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { CircleX } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { changePasswordSchema, type ChangePasswordField } from '../schema/profile-schema';
import { useChangePassword } from '../hooks/change-password-hook';
import { PasswordField } from './password-field';

export function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordField>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const { mutate, isPending, error } = useChangePassword();

  const onSubmit = (values: ChangePasswordField) =>
    mutate(values, {
      onSuccess: (result) => {
        toast.success(result.message || 'Password changed successfully'); 
        reset(); 
      },
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className='flex flex-col gap-4'>
      <PasswordField
        id='currentPassword'
        label='Current Password'
        autoComplete='current-password'
        registration={register('currentPassword')}
        error={errors.currentPassword?.message}
      />

      <PasswordField
        id='newPassword'
        label='New Password'
        autoComplete='new-password'
        registration={register('newPassword')}
        error={errors.newPassword?.message}
      />

      <PasswordField
        id='confirmPassword'
        label='Confirm New Password'
        autoComplete='new-password'
        registration={register('confirmPassword')}
        error={errors.confirmPassword?.message}
      />

      {error && (
        <div
          role='alert'
          className='flex items-center justify-center gap-2 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-600'
        >
          <CircleX size={16} aria-hidden='true' />
          {error.message}
        </div>
      )}

      <Button type='submit' disabled={isPending} className="rounded-none py-5 mt-4">
        {isPending ? 'Updating...' : 'Update Password'}
      </Button>
    </form>
  );
}