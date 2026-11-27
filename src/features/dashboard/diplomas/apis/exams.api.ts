"use server";

import axios from "axios";
import { HEADERS } from "@/shared/constants/api.constants";
import type { DiplomaExams, DiplomaExamsApiResponse } from '../types/exams-type';
import { redirect } from "next/navigation";
import { getAuthToken } from "@/features/auth/utils/token.action";
import { handleApiError } from "@/shared/utils/handle-api-error";

const getAccessToken = async () => {
  const jwt = await getAuthToken();
  if (!jwt?.token) redirect("/login");
  return jwt.token;
};

export const getDiplomaExams = async (diplomaId: string): Promise<DiplomaExams> => {
  const token = await getAccessToken();
  let body: DiplomaExamsApiResponse;

  try {
    const res = await axios.get<DiplomaExamsApiResponse>(
      `${process.env.NEXT_PUBLIC_API_URL}/diplomas/${encodeURIComponent(diplomaId)}`,
      { headers: HEADERS.authorization(token) },
    );
    body = res.data;
  } catch (error) {
    handleApiError(error, "Could not load exams");
  }

  if (!body.status) throw new Error("Could not load exams");

  const { diploma } = body.payload;
  return {
    id: diploma.id,
    title: diploma.title.trim(),
    exams: diploma.exams.map((e) => ({
      ...e,
      title: e.title.trim(),
      description: e.description.trim(),
    })),
  };
};