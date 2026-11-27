
'use client';
import { useMutation } from '@tanstack/react-query';
import { sendOtp, verifyOtp } from '../apis/otp.apis';

// Wraps email verification-code requests in a mutation.
export function useSendOtp() {
  return useMutation({
    // Requests a code and converts API failures to errors.
    mutationFn: async (email: string) => {
      const data = await sendOtp(email);
      if (!data.status) throw new Error(data.message);   // the backend can answer 200 with status: false
      return data;
    },
  });
}

// Wraps verification-code checks in a mutation.
export function useVerifyOtp() {
  return useMutation({
    // Verifies the code and converts API failures to errors.
    mutationFn: async (v: { email: string; otp: string }) => {
      const data = await verifyOtp(v.email, v.otp);
      if (!data.status) throw new Error(data.message);
      return data;
    },
  });
}