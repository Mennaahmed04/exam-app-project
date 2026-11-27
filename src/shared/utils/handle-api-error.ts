import { AxiosError } from "axios";
import { redirect } from "next/navigation";

export function handleApiError(error: unknown, fallback: string): never {
  if (error instanceof AxiosError) {
    if (error.response?.status === 401) {
      redirect('/login'); // no token or expired: log in again
    }
    throw new Error(error.response?.data?.message || fallback);
  }
  throw new Error('Something went wrong');
}
