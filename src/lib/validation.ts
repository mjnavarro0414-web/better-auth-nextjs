import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email address.")
  .max(254, "Email addresses can't be longer than 254 characters.")
  .pipe(z.email("Enter a valid email address, like name@example.com."));

// Must match emailAndPassword.minPasswordLength / maxPasswordLength in lib/auth.ts.
const newPassword = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use 128 characters or fewer.");

const existingPassword = (message: string) =>
  z.string().min(1, message).max(128);

const checkbox = z.preprocess(
  (value) => value === "on" || value === "true",
  z.boolean(),
);

export const signInSchema = z.object({
  email,
  password: existingPassword("Enter your password."),
  rememberMe: checkbox,
  callbackUrl: z.string().optional(),
});

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(100, "Use 100 characters or fewer."),
  email,
  password: newPassword,
});

export const forgotPasswordSchema = z.object({ email });

export const resendVerificationSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .min(1, "This reset link is missing its token. Request a new link."),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: existingPassword("Enter your current password."),
    newPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password that's different from your current one.",
  });

export const socialProviderSchema = z.enum(["github", "google"]);
