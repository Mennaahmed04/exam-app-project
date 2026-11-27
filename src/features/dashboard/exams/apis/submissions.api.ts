"use server";

import axios from "axios";
import { HEADERS } from "@/shared/constants/api.constants";
import { handleApiError } from '@/shared/utils/handle-api-error';
import { getAuthToken } from "@/features/auth/utils/token.action";
import { redirect } from "next/navigation";
import type { ExamResult, SubmitExamApiResponse, SubmitExamPayload } from '../types/submission-type';

const getAccessToken = async () => {
  const jwt = await getAuthToken();
  if (!jwt?.token) redirect("/login");
  return jwt.token;
};

export const submitExam = async (payload: SubmitExamPayload): Promise<ExamResult> => {
  const token = await getAccessToken();
  let body: SubmitExamApiResponse;

  try {
    const res = await axios.post<SubmitExamApiResponse>(
      `${process.env.NEXT_PUBLIC_API_URL}/submissions`,
      payload,
      { headers: { ...HEADERS.jsonBody, ...HEADERS.authorization(token) } },
    );
    body = res.data;
  } catch (error) {
    handleApiError(error, 'Could not submit your answers');
  }

  if (!body.status) throw new Error('Could not submit your answers');

  return { submission: body.payload.submission, analytics: body.payload.analytics };
};
