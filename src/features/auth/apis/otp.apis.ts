
import axios, { AxiosError, AxiosResponse } from 'axios';
import { ApiResponse } from '@/shared/types/api';
import { HEADERS } from '@/shared/constants/api.constants';


// Requests a verification code for an email address.
export const sendOtp = async (email: string) => {
  try {
    const payload: AxiosResponse<ApiResponse<unknown>> = await axios({
      url: `${process.env.NEXT_PUBLIC_API_URL}/auth/send-email-verification`,
      method: 'POST',
      data: { email },
      headers: { ...HEADERS.jsonBody },
    });
    return payload.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Could not send the code';
      throw new Error(message);
    }
    throw new Error('Something went wrong');
  }
};

// Checks an email address and verification code.
export const verifyOtp = async (email: string, otp: string) => {
  try {
    const payload: AxiosResponse<ApiResponse<unknown>> = await axios({
      url: `${process.env.NEXT_PUBLIC_API_URL}/auth/confirm-email-verification`,
      method: "POST",
      data: { email, code: otp },   
      headers: { ...HEADERS.jsonBody },
    });
    return payload.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Invalid or expired code';
      throw new Error(message);
    }
    throw new Error('Something went wrong');
  }
};