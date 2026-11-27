import { emailSchema } from "@/features/auth/schemas/verify-email-schema";
import { isValidPhoneNumber } from "libphonenumber-js/min";
import { z } from "zod";

export const checkVerificationCodeSchema = z
  .object({
    code: z
      .string({ message: "Verification code is required" })
      .length(6, "Verification code must be exactly 6 digits"),
  })
  .strict();
export const changeNewEmailSchema = z
  .object({
    newEmail: emailSchema,
  })
  .strict();

const egyptianLocalPhonePattern = /^01[0125][0-9]{8}$/;

export const accountProfileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z
    .string()
    .refine(
      (value) =>
        value === "" ||
        isValidPhoneNumber(value) ||
        egyptianLocalPhonePattern.test(value),
      "Please enter a valid international phone number",
    )
    .optional()
    .or(z.literal("")),
  profilePhoto: z.string().nullable().optional(),
});

export const profileSchema = z
  .object({
    firstName: z.string().trim().min(1, "First name is required"),
    lastName: z.string().trim().min(1, "Last name is required"),
    phone: z
      .string()
      .refine((value) => isValidPhoneNumber(value), "Enter a valid phone number"),
  })
  .strict();

export type ProfileField = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "At least one uppercase letter")
      .regex(/[a-z]/, "At least one lowercase letter")
      .regex(/[0-9]/, "At least one number")
      .regex(/[^A-Za-z0-9]/, "At least one special character"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .strict()
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"], 
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from the current one",
    path: ["newPassword"],
  });

export type ChangePasswordField = z.infer<typeof changePasswordSchema>;