
import { z } from "zod";

// ============================================
// REGISTER VALIDATION
// ============================================

export const registerSchema = z.object({
  body: z.object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must contain at least 2 characters.")
      .max(150, "Full name cannot exceed 150 characters."),

    email: z
      .string()
      .trim()
      .email("Please provide a valid email address.")
      .max(255, "Email cannot exceed 255 characters.")
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(12, "Password must contain at least 12 characters.")
      .max(128, "Password cannot exceed 128 characters.")
  }).strict()
});

// ============================================
// LOGIN VALIDATION
// ============================================

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Please provide a valid email address.")
      .max(255, "Email cannot exceed 255 characters.")
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(1, "Password is required.")
      .max(128, "Password cannot exceed 128 characters.")
  }).strict()
});

// ============================================
// EMAIL VERIFICATION VALIDATION
// ============================================

export const verifyEmailSchema = z.object({
  body: z.object({
    token_hash: z
      .string()
      .trim()
      .min(20, "Invalid verification token.")
      .max(2048, "Invalid verification token.")
  }).strict()
});

// ============================================
// FORGOT PASSWORD VALIDATION
// ============================================

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Please provide a valid email address.")
      .max(255, "Email cannot exceed 255 characters.")
      .transform((value) => value.toLowerCase())
  }).strict()
});

// ============================================
// RESET PASSWORD VALIDATION
// ============================================

export const resetPasswordSchema = z.object({
  body: z.object({
    access_token: z
      .string()
      .trim()
      .min(20, "Invalid recovery session.")
      .max(4096, "Invalid recovery session."),

    refresh_token: z
  .string()
  .trim()
  .min(1, "Refresh token is required.")
  .max(4096, "Invalid recovery session."),

    password: z
      .string()
      .min(12, "Password must contain at least 12 characters.")
      .max(128, "Password cannot exceed 128 characters.")
  }).strict()
});
