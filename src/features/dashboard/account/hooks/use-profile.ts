'use client';
import { useQuery } from '@tanstack/react-query';
import { getAccountProfileRequest } from '../api/account.action';

export const PROFILE_KEY = ['profile'] as const;

export function useProfile() {
  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: getAccountProfileRequest,
  });
}