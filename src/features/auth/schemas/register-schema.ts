import { z } from "zod";

// Validates the fields collected during registration.
export const registerObjectSchema = z
  .object({
    username: z
      .string({ message: "Username is required" })
      .trim()
      .min(3, { message: "Username must be at least 3 characters long." })
      .max(20, { message: "Username cannot exceed 20 characters." })
      .regex(/^[a-zA-Z0-9_]+$/, {
        message: "Username can only contain letters, numbers, and underscores.",
      }),
    email: z
      .string({ message: "Email is required" })
      .trim()
      .email({ message: "Please enter a valid email address." }),
    password: z
      .string({ message: "Password is required" })
      .min(8, { message: "Password must be at least 8 characters long" })
      .max(20, { message: "Password cannot exceed 20 characters" })
      .refine((val) => /[A-Z]/.test(val), {
        message: "Password must contain at least one uppercase letter",
      })
      .refine((val) => /[a-z]/.test(val), {
        message: "Password must contain at least one lowercase letter",
      })
      .refine((val) => /[0-9]/.test(val), {
        message: "Password must contain at least one number",
      })
      .refine((val) => /[^A-Za-z0-9]/.test(val), {
        message: "Password must contain at least one special character",
      }),
    confirmPassword: z.string({ message: "Please confirm your password" }),
    firstName: z
      .string()
      .trim()
      .min(1, { message: "First name is required" })
      .max(50, { message: "First name cannot exceed 50 characters" }),
    lastName: z
      .string()
      .trim()
      .min(1, { message: "Last name is required" })
      .max(50, { message: "Last name cannot exceed 50 characters" }),
    phone: z
      .string()
      .regex(
        /^(\+201|01|00201)[0125][0-9]{8}$/,
        "Please enter a valid Egyptian mobile number (e.g. 01551234567)",
      )
      .optional()
      .or(z.literal("")),
  })
  .strict();

// Requires the registration passwords to match.
export const registerFormSchema = registerObjectSchema.refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  },
);
// Validates a strong matching password for reset.
export const restPassowrdScema = z
  .object({
    password: z
      .string({ message: "Password is required" })
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must include at least one uppercase letter")
      .regex(/[a-z]/, "Password must include at least one lowercase letter")
      .regex(/[0-9]/, "Password must include at least one number")
      .regex(
        /[^A-Za-z0-9]/,
        "Password must include at least one special character",
      ),
    confirmPassword: z.string({ message: "Please confirm your password" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })


// Validates the six-digit email verification code.
export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, { message: "Enter the 6-digit code" })
    .regex(/^[0-9]+$/, { message: "The code can only contain digits" }),
});

// Infers the form type from the registration schema.
export type RegisterField = z.infer<typeof registerFormSchema>;