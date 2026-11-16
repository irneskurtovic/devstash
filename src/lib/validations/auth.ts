import { z } from "zod";

const email = z.email("Enter a valid email address").trim().toLowerCase();

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export const resendVerificationSchema = z.object({ email });

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email,
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
