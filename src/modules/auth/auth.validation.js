
import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must contain at least 2 characters")
      .max(150, "Full name cannot exceed 150 characters"),

    email: z
      .string()
      .trim()
      .email("Please provide a valid email address")
      .max(255)
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(12, "Password must contain at least 12 characters")
      .max(128, "Password cannot exceed 128 characters")
  }).strict()
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .email("Please provide a valid email address")
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(1, "Password is required")
      .max(128)
  }).strict()
});

// Email confirmation token validation.
export const verifyEmailSchema = z.object({
  body: z.object({
    token_hash: z
      .string()
      .trim()
      .min(20, "Invalid verification token.")
      .max(2048, "Invalid verification token.")
  }).strict()
});
