'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { PhoneInput } from '@/shared/components/reui/phone-input';
import { ChangeEmailDialog } from './change-email-dialog';
import { DeleteAccountDialog } from './delete-account-dialog';
import { useUpdateAccount } from '../hooks/update-profile-hook';
import { type ProfileField, profileSchema } from '../schema/profile-schema';
import type { UserType } from '@/features/auth/types/user-types';

import { toE164, toLocal } from '../utils/phone';
import { toast } from 'sonner';
import { PencilLine } from 'lucide-react';

export function ProfileForm({ user }: { user: UserType }) {
  const [email, setEmail] = useState(user.email);
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<ProfileField>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      phone: toE164(user.phone),
    },
  });

  const { mutate: updateAccount, isPending: isSaving, error: saveError } = useUpdateAccount();

  const onSubmit = (values: ProfileField) => {
    updateAccount(
      { ...values, phone: toLocal(values.phone) },
      {
        onSuccess: () => {
          reset(values);
          toast.success('Profile updated successfully');
        },
      },
    );
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className='flex flex-col gap-4'>
        <div className='grid gap-4 md:grid-cols-2'>
          <div>
            <label htmlFor='firstName' className='text-sm font-medium'>First name</label>
            <Input id='firstName' {...register('firstName')} className='py-3' />
            {errors.firstName && <p className='text-sm text-red-500'>{errors.firstName.message}</p>}
          </div>
          <div>
            <label htmlFor='lastName' className='text-sm font-medium'>Last name</label>
            <Input id='lastName' {...register('lastName')} className='py-3' />
            {errors.lastName && <p className='text-sm text-red-500'>{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor='username' className='text-sm font-medium'>Username</label>
          <Input
            id='username'
            value={user.username}
            disabled
            className='bg-gray-100 py-3 text-gray-600'
          />
        </div>

        <div>
          <div className='mb-1 flex items-center justify-between'>
            <label htmlFor='email' className='text-sm font-medium'>Email</label>
            <Button
              type='button'
              variant='link'
              className='h-auto p-0'
              onClick={() => setIsEmailDialogOpen(true)}
            >
             <PencilLine/> Change 
            </Button>
          </div>
          <Input id='email' type='email' value={email} readOnly className='py-3' />
        </div>

        <div>
          <label htmlFor='phone' className='text-sm font-medium'>Phone</label>
          <Controller
            name='phone'
            control={control}
            render={({ field }) => (
              <PhoneInput
                id='phone'
                defaultCountry='EG'
                value={field.value}
                onChange={(value) => field.onChange(value ?? '')}
              />
            )}
          />
          {errors.phone && <p className='text-sm text-red-500'>{errors.phone.message}</p>}
        </div>

        {saveError && <p className='text-sm text-red-500' role='alert'>{saveError.message}</p>}

        <div className='grid gap-4 md:grid-cols-2 mt-4 '>
          <Button
            type='button'
            variant='outline'
            className='bg-red-50 py-5 text-sm font-medium text-red-600 hover:bg-red-100 hover:text-red-700'
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            Delete My Account
          </Button>
          <Button
            className='rounded-none bg-blue-600 py-5 text-sm font-medium text-white'
            type='submit'
            disabled={isSaving || !isDirty}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
      {isEmailDialogOpen && (
        <ChangeEmailDialog
          currentEmail={email}
          onEmailChanged={setEmail}
          onClose={() => setIsEmailDialogOpen(false)}
        />
      )}
      {isDeleteDialogOpen && (
        <DeleteAccountDialog onClose={() => setIsDeleteDialogOpen(false)} />
      )}
    </>
  );
}
