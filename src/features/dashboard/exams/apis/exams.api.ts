'use server';

import axios from 'axios';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getAuthToken } from '@/features/auth/utils/token.action';
import { HEADERS } from '@/shared/constants/api.constants';
import { handleApiError } from '@/shared/utils/handle-api-error';

import type {
  Exam,
  ExamDetails,
  ExamDetailsApiResponse,
  ExamsApiResponse,
  ExamsBatch,
} from '../types/exam-type';

type ExamSort = {
  sortBy: 'title' | 'questionsCount' | 'createdAt';
  sortOrder: 'asc' | 'desc';
};

export type ExamValues = Pick<Exam, 'title' | 'description' | 'image' | 'duration' | 'diplomaId'>;

export type UpdateExamValues = ExamValues;

export type CreateQuestionValues = {
  text: string;
  answers: { text: string; isCorrect: boolean }[];
};

// Number of exams per page
const EXAMS_PER_PAGE = 12;

const apiUrl = (path: string) => `${process.env.NEXT_PUBLIC_API_URL}${path}`;

// Example: examUrl() -> ".../exams", examUrl("1") -> ".../exams/1"
const examUrl = (examId?: string) => apiUrl(`/exams${examId ? `/${encodeURIComponent(examId)}` : ''}`);

// Page path in the admin area, for revalidatePath
const examPagePath = (examId: string) => `/admin/exams/${encodeURIComponent(examId)}`;

// Headers for requests that send JSON
const jsonHeaders = (token: string) => ({
  ...HEADERS.authorization(token),
  ...HEADERS.jsonBody,
});

// Redirect guests to login, and return the token
const getAccessToken = async () => {
  const jwt = await getAuthToken();
  if (!jwt?.token) redirect('/login');
  return jwt.token;
};

export const getExams = async (
  diplomaId: string,
  page = 1,
  sort?: ExamSort,
): Promise<ExamsBatch> => {
  const token = await getAccessToken();
  let body: ExamsApiResponse;

  try {
    const res = await axios.get<ExamsApiResponse>(examUrl(), {
      // Axios skips undefined params, so an empty diplomaId is not sent
      params: {
        diplomaId: diplomaId || undefined,
        page,
        limit: EXAMS_PER_PAGE,
        ...sort,
      },
      headers: HEADERS.authorization(token),
    });
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not load exams');
  }

  if (!body.status) throw new Error('Could not load exams');

  const { data, metadata } = body.payload;
  return {
    // Remove extra spaces from the text fields
    exams: data.map((exam) => ({
      ...exam,
      title: exam.title.trim(),
      description: exam.description.trim(),
    })),
    nextPage: metadata.page < metadata.totalPages ? metadata.page + 1 : null,
    page: metadata.page,
    limit: metadata.limit,
    total: metadata.total,
    totalPages: metadata.totalPages,
  };
};

export const getExamDetails = async (examId: string): Promise<ExamDetails> => {
  const token = await getAccessToken();
  let body: ExamDetailsApiResponse;

  try {
    const res = await axios.get<ExamDetailsApiResponse>(examUrl(examId), {
      headers: HEADERS.authorization(token),
    });
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not load the exam');
  }

  if (!body.status) throw new Error('Could not load the exam');

  // Keep only the fields the app needs, and flatten the diploma title
  const { exam } = body.payload;
  return {
    id: exam.id,
    title: exam.title.trim(),
    description: exam.description.trim(),
    image: exam.image,
    duration: exam.duration,
    immutable: exam.immutable,
    questionsCount: exam.questionsCount,
    diplomaId: exam.diplomaId,
    diplomaTitle: exam.diploma.title.trim(),
  };
};

export const createExam = async (values: ExamValues): Promise<void> => {
  const token = await getAccessToken();

  try {
    await axios.post(examUrl(), values, { headers: jsonHeaders(token) });
  } catch (error) {
    handleApiError(error, 'Could not create exam');
  }

  // Refresh the list page
  revalidatePath('/admin/exams');
};

export const updateExam = async (examId: string, values: UpdateExamValues): Promise<void> => {
  const token = await getAccessToken();

  try {
    await axios.put(examUrl(examId), values, { headers: jsonHeaders(token) });
  } catch (error) {
    handleApiError(error, 'Could not update exam');
  }

  // Refresh the list page, the details page and the edit page
  revalidatePath('/admin/exams');
  revalidatePath(examPagePath(examId));
  revalidatePath(`${examPagePath(examId)}/edit`);
};

export const deleteExam = async (examId: string): Promise<void> => {
  const token = await getAccessToken();

  try {
    await axios.delete(examUrl(examId), { headers: HEADERS.authorization(token) });
  } catch (error) {
    handleApiError(error, 'Could not delete exam');
  }

  // Refresh the list page
  revalidatePath('/admin/exams');
};

export const createExamQuestion = async (
  examId: string,
  values: CreateQuestionValues,
): Promise<void> => {
  const token = await getAccessToken();

  try {
    await axios.post(apiUrl(`/questions/exam/${encodeURIComponent(examId)}`), values, {
      headers: jsonHeaders(token),
    });
  } catch (error) {
    handleApiError(error, 'Could not add question');
  }

  // Refresh the list page and the exam page (the question count changed)
  revalidatePath('/admin/exams');
  revalidatePath(examPagePath(examId));
};