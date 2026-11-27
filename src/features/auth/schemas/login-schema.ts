import { z } from "zod"

// Validates login credentials before submission.
export const LoginFormSchema = z
.object({
  username:z
   .string({ message: "Username is required" })
   .nonempty("your username is required"),
  password:z
   .string({ message: "Password is required" })
   .min(8, "Password must be at least 8 characters")
   .regex(/[A-Z]/, "Password must include at least one uppercase letter")
   .regex(/[a-z]/, "Password must include at least one lowercase letter")
   .regex(/[0-9]/, "Password must include at least one number")
   .regex(
     /[^A-Za-z0-9]/,
     "Password must include at least one special character",
    ),
  rememberMe: z.boolean().optional(),
})
.strict();