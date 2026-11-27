'use client';
import type { FormEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { RegisterField } from '../../types/auth-types';

// Collects profile details before account creation.
export function UserInfoStep({ onNext }: { onNext: () => void }) {
 const {
    register,
    trigger,
    formState: { errors },
  } = useFormContext<RegisterField>();
 
  // Validates profile fields before advancing.
  const handleNext = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await trigger(['firstName', 'lastName', 'username', 'phone']);
    if (ok) onNext();
  };
  return (
    <form onSubmit={handleNext} noValidate>
      <h2 className='text-2xl font-bold text-primary mb-4'>
        Tell us more about you
      </h2>
 
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
        {/* First name */}
        <div className='mb-4'>
          <label htmlFor='firstName' className='font-medium'>
            First name<span className='text-red-500'>*</span>
          </label>
          <Input id='firstName' placeholder='Ahmed' className='py-3 ' {...register('firstName')} />
          {errors.firstName && (
            <p className='text-sm text-red-500'>{errors.firstName.message}</p>
          )}
        </div>
 
        {/* Last name */}
        <div className='mb-4'>
          <label htmlFor='lastName' className='font-medium'>
            Last name<span className='text-red-500'>*</span>
          </label>
          <Input id='lastName' placeholder='Abdullah' className='py-3 ' {...register('lastName')} />
          {errors.lastName && (
            <p className='text-sm text-red-500'>{errors.lastName.message}</p>
          )}
        </div>
      </div>
 
      {/* Username */}
      <div className='mb-4'>
        <label htmlFor='username' className='font-medium'>
          Username<span className='text-red-500'>*</span>
        </label>
        <Input id='username' placeholder='user123' className='py-3 ' {...register('username')} />
        {errors.username && (
          <p className='text-sm text-red-500'>{errors.username.message}</p>
        )}
      </div>
 
      {/* Phone (optional) */}
      <div className='mb-4'>
        <label htmlFor='phone' className='font-medium'>
          Phone
        </label>
        <Input id='phone' placeholder='01012345678' className='py-3 ' {...register('phone')} />
        {errors.phone && (
          <p className='text-sm text-red-500'>{errors.phone.message}</p>
        )}
      </div>
 
      <Button
        type='submit'
        variant='outline'
        className='w-full border-primary bg-blue-50 hover:bg-blue-100 py-5 mt-4'
      >
        Next <ChevronRight />
      </Button>
    </form>
  );
}