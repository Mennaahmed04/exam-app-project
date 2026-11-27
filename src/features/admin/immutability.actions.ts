'use server';

import axios, { type AxiosResponse } from 'axios';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { USER_role } from '@/features/auth/constant/user.constant';
import { getAuthToken } from '@/features/auth/utils/token.action';
import { HEADERS } from '@/shared/constants/api.constants';
import { handleApiError } from '@/shared/utils/handle-api-error';

type Resource = 'diplomas' | 'exams';

type ApiStatusResponse = { status?: boolean; message?: string };

const UPDATE_FAILED_MESSAGE = 'Could not update immutability';

export async function setContentImmutable(
  resource: Resource,
  id: string,
  immutable: boolean,
): Promise<void> {
  // Only signed-in super admins can change immutability
  const jwt = await getAuthToken();
  if (!jwt?.token || !jwt.user) redirect('/login');
  if (jwt.user.role !== USER_role.superAdmin) {
    throw new Error('Only super admins are allowed to toggle the immutability');
  }

  // Validate the input, since server actions can be called with any values
  if (!id || typeof immutable !== 'boolean') {
    throw new Error('Invalid immutability request');
  }

  const encodedId = encodeURIComponent(id);

  // Send the update to the backend
  let response: AxiosResponse<ApiStatusResponse>;
  try {
    response = await axios.patch<ApiStatusResponse>(
      `${process.env.NEXT_PUBLIC_API_URL}/${resource}/${encodedId}`,
      { immutable },
      { headers: { ...HEADERS.authorization(jwt.token), ...HEADERS.jsonBody } },
    );
  } catch (error) {
    handleApiError(error, UPDATE_FAILED_MESSAGE);
  }

  // The backend can answer 200 with status: false
  if (response.data?.status === false) {
    throw new Error(response.data.message || UPDATE_FAILED_MESSAGE);
  }

  // Refresh the list page and the details page
  revalidatePath(`/admin/${resource}`);
  revalidatePath(`/admin/${resource}/${encodedId}`);
}