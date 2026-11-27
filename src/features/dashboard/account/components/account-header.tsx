import Link from 'next/link';
import { ChevronLeft, User } from 'lucide-react';

export function AccountHeader() {
  return (
    <div className='flex items-center gap-2'>
      <Link href='/diplomas' aria-label='Back' className='grid place-items-center border border-primary px-1 py-3 text-primary'>
        <ChevronLeft />
      </Link>
      <div className='flex min-w-0 flex-1 items-center gap-2 bg-primary px-3 py-3 text-white sm:gap-3 sm:px-4'>
        <User />
        <h1 className='truncate text-lg font-semibold sm:text-xl'>Account Settings</h1>
      </div>
    </div>
  );
}