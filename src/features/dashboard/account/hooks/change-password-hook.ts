'use client';
import { useMutation } from '@tanstack/react-query';
import { changePasswordRequest } from '../api/account.action'; 
import type { ChangePasswordField } from '../schema/profile-schema';

export function useChangePassword() {
  return useMutation({
    mutationFn: async (values: ChangePasswordField) => {
      const result = await changePasswordRequest(values);

      if (!result.status) throw new Error(result.message || 'Something went wrong');

      return result;
    },
  });
}