
'use client';
import { useMutation } from '@tanstack/react-query';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { register } from '../apis/register.apis';
import type { RegisterField } from '../types/auth-types';

// Registers the user, signs in, and redirects.
export function useRegister() {
  const router = useRouter();

  return useMutation({
    // Creates the account and establishes its session.
    mutationFn: async (values: RegisterField) => {
      const data = await register(values);
      if (!data.status) throw new Error(data.message);

      const res = await signIn('credentials', {
        username: values.username,
        password: values.password,
        redirect: false,
      });
      if (!res?.ok) throw new Error('Account created, but sign in failed. Please log in.');
    },
    // Redirects safely after successful registration.
    onSuccess: () => {
      const wanted = new URLSearchParams(window.location.search).get('callbackUrl');
      const safe = wanted && wanted.startsWith('/') && !wanted.startsWith('//') ? wanted : '/';
      router.replace(safe);
      router.refresh();
    },
  });
}