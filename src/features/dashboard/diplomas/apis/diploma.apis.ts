'use server';

import axios from 'axios';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getAuthToken } from '@/features/auth/utils/token.action';
import { DIPLOMAS_PER_PAGE, HEADERS } from '@/shared/constants/api.constants';
import { handleApiError } from '@/shared/utils/handle-api-error';

import type { Diploma, DiplomasApiResponse, DiplomasBatch } from '../types/diploma-type';

type DiplomaValues = Pick<Diploma, 'title' | 'description' | 'image'>;

type DiplomaFilters = {
  search?: string;
  immutable?: boolean;
  sortBy?: 'title' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
};

type DiplomaDetailApiResponse = {
  status: boolean;
  message?: string;
  payload: { diploma: Diploma };
};

type DiplomaMutationApiResponse = {
  status: boolean;
  message?: string;
};

// Example: diplomaUrl() -> ".../diplomas", diplomaUrl("1") -> ".../diplomas/1"
const diplomaUrl = (id?: string) =>
  `${process.env.NEXT_PUBLIC_API_URL}/diplomas${id ? `/${encodeURIComponent(id)}` : ''}`;

// Headers for requests that send JSON
const jsonHeaders = (token: string) => ({
  ...HEADERS.authorization(token),
  ...HEADERS.jsonBody,
});

// Remove extra spaces from the text fields
const trimDiploma = (diploma: Diploma): Diploma => ({
  ...diploma,
  title: diploma.title.trim(),
  description: diploma.description.trim(),
});

// Redirect guests to login, and return the token
const getAccessToken = async () => {
  const jwt = await getAuthToken();
  if (typeof jwt?.token !== 'string') redirect('/login');
  return jwt.token;
};

export const getDiplomas = async (
  page = 1,
  limit = DIPLOMAS_PER_PAGE,
  filters: DiplomaFilters = {},
): Promise<DiplomasBatch> => {
  const token = await getAccessToken();
  let body: DiplomasApiResponse;

  try {
    const res = await axios.get<DiplomasApiResponse>(diplomaUrl(), {
      params: { page, limit, ...filters },
      headers: HEADERS.authorization(token),
    });
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not load diplomas');
  }

  if (!body.status) throw new Error('Could not load diplomas');

  const { data, metadata } = body.payload;
  return {
    diplomas: data.map(trimDiploma),
    nextPage: metadata.page < metadata.totalPages ? metadata.page + 1 : null,
    total: metadata.total,
    totalPages: metadata.totalPages,
  };
};

export const getDiplomaById = async (id: string): Promise<Diploma> => {
  const token = await getAccessToken();
  let body: DiplomaDetailApiResponse;

  try {
    const res = await axios.get<DiplomaDetailApiResponse>(diplomaUrl(id), {
      headers: HEADERS.authorization(token),
    });
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not load diploma');
  }

  if (!body.status) throw new Error(body.message || 'Could not load diploma');
  return trimDiploma(body.payload.diploma);
};

export const updateDiploma = async (id: string, values: DiplomaValues): Promise<void> => {
  const token = await getAccessToken();
  let body: DiplomaMutationApiResponse;

  try {
    const res = await axios.put<DiplomaMutationApiResponse>(diplomaUrl(id), values, {
      headers: jsonHeaders(token),
    });
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not update diploma');
  }

  if (!body.status) throw new Error(body.message || 'Could not update diploma');

  // Refresh the list page and the edit page
  revalidatePath('/admin/diplomas');
  revalidatePath(`/admin/diplomas/${encodeURIComponent(id)}/edit`);
};

export const createDiploma = async (values: DiplomaValues): Promise<void> => {
  const token = await getAccessToken();
  let body: DiplomaMutationApiResponse;

  try {
    const res = await axios.post<DiplomaMutationApiResponse>(diplomaUrl(), values, {
      headers: jsonHeaders(token),
    });
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not create diploma');
  }

  if (!body.status) throw new Error(body.message || 'Could not create diploma');

  // Refresh the list page
  revalidatePath('/admin/diplomas');
};

export const deleteDiploma = async (id: string): Promise<void> => {
  const token = await getAccessToken();
  let body: DiplomaMutationApiResponse;

  try {
    const res = await axios.delete<DiplomaMutationApiResponse>(diplomaUrl(id), {
      headers: HEADERS.authorization(token),
    });
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not delete diploma');
  }

  if (!body.status) throw new Error(body.message || 'Could not delete diploma');
};