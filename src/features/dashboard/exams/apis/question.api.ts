'use server';

import axios from 'axios';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getAuthToken } from '@/features/auth/utils/token.action';
import { HEADERS } from '@/shared/constants/api.constants';
import { handleApiError } from '@/shared/utils/handle-api-error';

import type {
  Question,
  QuestionDetails,
  QuestionDetailsApiResponse,
  QuestionsApiResponse,
} from '../types/question-type';

export type UpdateQuestionValues = {
  text: string;
  answers: { text: string; isCorrect: boolean }[];
};

const apiUrl = (path: string) => `${process.env.NEXT_PUBLIC_API_URL}${path}`;

// Example: "/questions/1", or "/questions/exam/1" with a prefix
const questionUrl = (id: string) => apiUrl(`/questions/${encodeURIComponent(id)}`);

// Page paths in the admin area, for revalidatePath
const examPagePath = (examId: string) => `/admin/exams/${encodeURIComponent(examId)}`;
const questionPagePath = (examId: string, questionId: string) =>
  `${examPagePath(examId)}/questions/${encodeURIComponent(questionId)}`;

// Headers for requests that send JSON
const jsonHeaders = (token: string) => ({
  ...HEADERS.authorization(token),
  ...HEADERS.jsonBody,
});

// Remove extra spaces from the question and its answers
const trimQuestion = (question: Question): Question => ({
  ...question,
  text: question.text.trim(),
  answers: question.answers.map((answer) => ({ ...answer, text: answer.text.trim() })),
});

// Redirect guests to login, and return the token
const getAccessToken = async () => {
  const jwt = await getAuthToken();
  if (!jwt?.token) redirect('/login');
  return jwt.token;
};

export const getExamQuestions = async (examId: string): Promise<Question[]> => {
  const token = await getAccessToken();
  let body: QuestionsApiResponse;

  try {
    const res = await axios.get<QuestionsApiResponse>(
      apiUrl(`/questions/exam/${encodeURIComponent(examId)}`),
      { headers: HEADERS.authorization(token) },
    );
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not load the questions');
  }

  if (!body.status) throw new Error('Could not load the questions');

  return body.payload.questions.map(trimQuestion);
};

export const getQuestionDetails = async (questionId: string): Promise<QuestionDetails> => {
  const token = await getAccessToken();
  let body: QuestionDetailsApiResponse;

  try {
    const res = await axios.get<QuestionDetailsApiResponse>(questionUrl(questionId), {
      headers: HEADERS.authorization(token),
    });
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not load the question');
  }

  if (!body.status) throw new Error('Could not load the question');

  return body.payload.question;
};

export const updateQuestion = async (
  questionId: string,
  values: UpdateQuestionValues,
  examId: string,
): Promise<void> => {
  const token = await getAccessToken();

  try {
    await axios.put(questionUrl(questionId), values, { headers: jsonHeaders(token) });
  } catch (error) {
    handleApiError(error, 'Could not update the question');
  }

  // Refresh the exam page, the question page and the edit page
  revalidatePath(examPagePath(examId));
  revalidatePath(questionPagePath(examId, questionId));
  revalidatePath(`${questionPagePath(examId, questionId)}/edit`);
};

export const deleteQuestion = async (questionId: string, examId: string): Promise<void> => {
  const token = await getAccessToken();

  try {
    await axios.delete(questionUrl(questionId), { headers: HEADERS.authorization(token) });
  } catch (error) {
    handleApiError(error, 'Could not delete the question');
  }

  // Refresh the exam page (the question count changed)
  revalidatePath(examPagePath(examId));
};