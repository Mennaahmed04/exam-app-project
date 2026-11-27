
import axios, { AxiosError, AxiosResponse } from 'axios';
import { IloginResponse, RegisterField } from '../types/auth-types';
import { ApiResponse } from '@/shared/types/api';
import { HEADERS } from '@/shared/constants/api.constants';

// Submits registration data and normalizes API errors.
export const register = async (values: RegisterField) => {
  try {
    const payload: AxiosResponse<ApiResponse<IloginResponse>> = await axios({
      url: `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
      method: 'POST',
      data: values,
      headers: { ...HEADERS.jsonBody },
    });
    return payload.data;
  } catch (error) {
   
if (error instanceof AxiosError) {
  const first = error.response?.data?.errors?.[0];
  const message = first?.message || error.response?.data?.message || "Could not create the account";
  const err = new Error(message) as Error & { field?: string };
  err.field = first?.path || undefined;      
  throw err;
}
    throw new Error('Something went wrong');
  }
};