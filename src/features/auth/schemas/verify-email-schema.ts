import { z } from "zod";

// Validates an email address for account recovery.
export const emailSchema = z
  .string({ message: "Email is required" })
  .email({ message: "Please enter a valid email address" });

// Validates the request used to send a verification email.
export const sendEmailVerificationBodySchema = z
  .object({
    email: emailSchema,
     redirectUrl: z.string().url({ message: "Invalid URL" }).optional(),
  })
  .strict();


// Validates an email and its one-time verification code.
export const verifyOtpBodySchema = z
  .object({
    email: emailSchema,
    code: z
      .string({ message: "Verification code is required" })
      .length(6, "Verification code must be exactly 6 digits"),
  })
  .strict();