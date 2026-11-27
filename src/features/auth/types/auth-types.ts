import { z } from "zod";
import { LoginFormSchema } from "../schemas/login-schema";
import { UserType } from "./user-types";
import { registerFormSchema, restPassowrdScema } from "../schemas/register-schema";
import { sendEmailVerificationBodySchema, verifyOtpBodySchema } from "../schemas/verify-email-schema";
import { accountProfileSchema, changeNewEmailSchema, checkVerificationCodeSchema } from "@/features/dashboard/account/schema/profile-schema";

export interface IloginResponse {
  user: UserType;
  token: string;
}

export type LoginField = z.infer<typeof LoginFormSchema>;
export type RegisterField = z.infer<typeof registerFormSchema>;
export type VerifyOtpField = z.infer<typeof verifyOtpBodySchema>;
export type VerifyEmailField = z.infer<typeof sendEmailVerificationBodySchema>;
export type ResetPassowrdField = z.infer<typeof restPassowrdScema>;
export type ChangeNewEmailField = z.infer<typeof changeNewEmailSchema>;
export type checkVerificationCodeField = z.infer<typeof checkVerificationCodeSchema>;
export type AccountProfileField = z.infer<typeof accountProfileSchema>;

export type ActionResult = { ok: true } | { ok: false; message: string };

export interface IsendEmailVerificationResponse {
  message: string;
  code: string;
}

export interface IforgetPasswordResponse {
  message: string;
}