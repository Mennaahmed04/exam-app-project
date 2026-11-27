"use server";

import axios from "axios";
import type { ZodError } from "zod";
import type { AccountProfileField, ChangeNewEmailField, checkVerificationCodeField } from "@/features/auth/types/auth-types";
import { getAuthToken } from "@/features/auth/utils/token.action";
import { accountProfileSchema, changeNewEmailSchema, checkVerificationCodeSchema } from "../schema/profile-schema";
import { HEADERS } from "@/shared/constants/api.constants";
import type { ApiResponse } from "@/shared/types/api";
import type { UserType } from "@/features/auth/types/user-types";
import { changePasswordSchema, type ChangePasswordField } from "../schema/profile-schema";


// Every request needs the token, so we read it in one place.
async function getTokenOrThrow() {
  const jwt = await getAuthToken();
  if (!jwt?.token) throw new Error("Unauthorized");
  return jwt.token;
}

// JSON body + Bearer token
const authHeaders = (token: string) => ({ ...HEADERS.jsonBody, ...HEADERS.authorization(token) });

// Turns a zod error into one readable sentence
function getValidationMessage(error: ZodError) {
  return error.issues
    .map((issue) => (issue.path.length > 0 ? `${issue.path.join(".")}: ${issue.message}` : issue.message))
    .join("; ");
}

// Turns ANY error into one message the user can read.
function getErrorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError(error)) return error instanceof Error ? error.message : fallback;

  const data = error.response?.data;

  //  validation error from the backend
  const firstError = Array.isArray(data?.errors) ? data.errors[0] : undefined;
  if (typeof firstError?.message === "string") {
    return typeof firstError.path === "string" ? `${firstError.path}: ${firstError.message}` : firstError.message;
  }

  // normal error
  if (Array.isArray(data?.message)) return data.message.join("; ");
  if (typeof data?.message === "string") return data.message;
  if (typeof data?.error === "string") return data.error;

  return fallback;
}

export const getAccountProfileRequest = async (): Promise<UserType> => {
  const token = await getTokenOrThrow();

  try {
    const { data } = await axios.get<ApiResponse<{ user: UserType }>>(`${process.env.NEXT_PUBLIC_API_URL}/users/profile`, {
      headers: HEADERS.authorization(token),
    });

    if (!data.status) throw new Error("Could not load your profile");
    return data.payload.user;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Could not load your profile"));
  }
};

// Step 1 of "change email": ask the backend to send a code to the new email
export const sendChangeEmailRequest = async (newEmail: ChangeNewEmailField): Promise<{ status: boolean; message?: string }> => {
  const token = await getTokenOrThrow();

  // check the data on the server
  const result = changeNewEmailSchema.safeParse(newEmail);
  if (!result.success) throw new Error(getValidationMessage(result.error));

  try {
    const { data } = await axios.post<{ status?: boolean; message?: string }>(`${process.env.NEXT_PUBLIC_API_URL}/users/email/request`, result.data, {
      headers: authHeaders(token),
    });

   
    return { status: data.status !== false, message: data.message };
  } catch (error) {
    return { status: false, message: getErrorMessage(error, "Could not send the email change request") };
  }
};

// Step 2 of "change email": send the code the user typed
export const sendVerificationCodeRequest = async (values: checkVerificationCodeField): Promise<ApiResponse<{ user: UserType }>> => {
  const token = await getTokenOrThrow();

  const result = checkVerificationCodeSchema.safeParse(values);
  if (!result.success) throw new Error(getValidationMessage(result.error));

  try {
    const { data } = await axios.post<{ message: string; user: UserType }>(`${process.env.NEXT_PUBLIC_API_URL}/users/email/confirm`, result.data, {
      headers: authHeaders(token),
    });

    return { status: true, message: data.message, payload: { user: data.user } };
  } catch (error) {
    return { status: false, message: getErrorMessage(error, "Could not verify the email change") };
  }
};

export const deleteAccountRequest = async () => {
  const token = await getTokenOrThrow();

  try {
    const { data } = await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/users/account`, { headers: authHeaders(token) });
    return data;
  } catch (error) {
    // e.g. 403: super admin accounts cannot be deleted
    throw new Error(getErrorMessage(error, "Could not delete your account"));
  }
};

export const updateAccountProfileRequest = async (value: AccountProfileField) => {
  const token = await getTokenOrThrow();

  const result = accountProfileSchema.safeParse(value);
  if (!result.success) {
    throw new Error(getValidationMessage(result.error) || "Please check your profile details");
  }

 
  const phone = result.data.phone;
  const body = { ...result.data, phone: phone?.startsWith("+20") ? `0${phone.slice(3)}` : phone };

  try {
    const { data } = await axios.patch<ApiResponse<{ user: UserType }>>(`${process.env.NEXT_PUBLIC_API_URL}/users/profile`, body, {
      headers: authHeaders(token),
    });

    if (!data.status) throw new Error(data.message);
    return data;
  } catch (error) {
    throw new Error(getErrorMessage(error, "Something went wrong"));
  }
};


export const changePasswordRequest = async (
  values: ChangePasswordField,
): Promise<{ status: boolean; message?: string }> => {
  const token = await getTokenOrThrow();

  // check the data on the server
  const result = changePasswordSchema.safeParse(values);
  if (!result.success) return { status: false, message: getValidationMessage(result.error) };

  try {
   const { data } = await axios.post<{ status?: boolean; message?: string }>(
      `${process.env.NEXT_PUBLIC_API_URL}/users/change-password`,
      result.data,
      { headers: authHeaders(token) },
    );

    return { status: data.status !== false, message: data.message };
  } catch (error) {
    return { status: false, message: getErrorMessage(error, "Something went wrong") };
  }
};