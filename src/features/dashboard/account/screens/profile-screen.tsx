'use client';

import { useProfile } from '@/features/dashboard/account/hooks/use-profile';
import { ProfileForm } from '../components/profile-form';
import { ProfileFormSkeleton } from '../skeletons/profile-form-skeleton';

export function ProfileScreen() {
  const { data: user, isPending, error, refetch } = useProfile();

  if (isPending) return <ProfileFormSkeleton />;

  if (error || !user) {
    return (
      <div className='flex items-center justify-center flex-col gap-2 mt-10'>
        <p className='text-red-500'>{error?.message ?? 'Could not load your profile.'}</p>
        <button type='button' onClick={() => refetch()} className='underline text-primary'>Try again</button>
      </div>
    );
  }

  return <ProfileForm user={user} />;
}