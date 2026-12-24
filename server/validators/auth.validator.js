import { z } from "zod";

const displayName = z.string().trim().min(1, "Enter your name").max(50);

export const profileSchema = z.strictObject({ name: displayName });

export const registerSchema = z.strictObject({
  name: displayName,
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email")),
  password: z.string().min(15, "Use at least 15 characters").max(128),
  confirmPassword: z.string().max(128),
}).refine((data) => data.password === data.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match",
});

export const loginSchema = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email")),
  password: z.string().min(1, "Enter your password").max(128),
});

export const passwordSchema = z.strictObject({
  currentPassword: z.string().min(1, "Enter your current password").max(128),
  newPassword: z.string().min(15, "Use at least 15 characters").max(128),
  confirmPassword: z.string().max(128),
}).refine((data) => data.newPassword === data.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match",
});
