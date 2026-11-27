'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CircleUserRound, LockKeyhole, LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';

const ITEMS = [
  { label: 'Profile', href: '/account-setting', icon: CircleUserRound },
  { label: 'Change Password', href: '/account-setting/change-password', icon: LockKeyhole },
];

export function AccountSidebar() {
  const pathname = usePathname();

  return (
    <aside className='flex w-full shrink-0 flex-col justify-between bg-white p-3 md:w-60 md:p-6'>
      <nav className='flex gap-2 md:flex-col md:gap-2.5'>
        {ITEMS.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-1 items-center justify-center gap-2 px-3 py-2 text-sm md:flex-none md:justify-start md:text-[16px] ${active ? 'bg-blue-50 text-primary' : 'text-gray-500'}`}
            >
              <Icon size={24} /> {label}
            </Link>
          );
        })}
      </nav>
       <button
      type='button'
      onClick={() => signOut({ callbackUrl: '/login' })}
      className='mt-3 flex items-center justify-center gap-2 bg-red-50 px-3 py-2 text-red-600 text-sm md:mt-auto md:justify-start md:text-[16px]'
    >
      <LogOut size={24} className=' rotate-180'/> Logout
    </button>
    </aside>
  );
}