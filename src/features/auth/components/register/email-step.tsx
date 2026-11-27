'use client';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { RegisterField } from '../../types/auth-types';
import { useSendOtp } from '../../hooks/use-otp-hook';

// Collects an email and starts verification.
export function EmailStep({ onNext }: { onNext: () => void }) {
  const { register, trigger, getValues, formState: { errors } } = useFormContext<RegisterField>();
  const { mutate, isPending, error } = useSendOtp();

  // Validates the email before requesting its code.
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!(await trigger('email'))) return; // 1) local validation
    mutate(getValues('email'), { onSuccess: onNext }); // 2) API, 3) next step
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor='email' className='text-lg font-medium'>Email</label>
      <Input id='email' type='email' placeholder='user@example.com' className='py-3 mb-1' {...register('email')} />
      {errors.email && <p className='text-sm text-red-500'>{errors.email.message}</p>}
      {error && <p className='text-sm text-red-500'>{error.message}</p>}

      <div className='my-5'>
        <Button type='submit' variant='outline' disabled={isPending}
          className='mb-6 w-full border-primary bg-blue-50 py-5 hover:bg-blue-100 sm:w-auto'>
          {isPending ? 'Sending...' : <>Next <ChevronRight /></>}
        </Button>
        <p className='text-center text-gray-500'>
          Already have an account? <Link href='/login' className='text-primary'>Login</Link>
        </p>
      </div>
    </form>
  );
}