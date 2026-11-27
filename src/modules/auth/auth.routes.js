
import { Router } from "express";

import {
  register,
  verifyEmailController,
  forgotPassword,
  resetPassword,
  login,
  logout,
  me
} from "./auth.controller.js";

import {
  registerSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  loginSchema
} from "./auth.validation.js";

import { validate } from "../../middlewares/validate.js";
import { authenticate } from "../../middlewares/authenticate.js";

import {
  authRateLimiter,
  loginRateLimiter
} from "../../middlewares/rateLimiter.js";

import {
  generateCsrfToken,
  doubleCsrfProtection
} from "../../config/csrf.js";

const router = Router();

// ============================================
// CSRF TOKEN
// ============================================

router.get("/csrf", generateCsrfToken);

// ============================================
// REGISTRATION
// ============================================

router.post(
  "/register",
  authRateLimiter,
  doubleCsrfProtection,
  validate(registerSchema),
  register
);

// ============================================
// EMAIL VERIFICATION
// ============================================

router.post(
  "/verify-email",
  authRateLimiter,
  doubleCsrfProtection,
  validate(verifyEmailSchema),
  verifyEmailController
);

// ============================================
// FORGOT PASSWORD
// ============================================

router.post(
  "/forgot-password",
  authRateLimiter,
  doubleCsrfProtection,
  validate(forgotPasswordSchema),
  forgotPassword
);

// ============================================
// RESET PASSWORD
// ============================================

router.post(
  "/reset-password",
  authRateLimiter,
  doubleCsrfProtection,
  validate(resetPasswordSchema),
  resetPassword
);

// ============================================
// LOGIN
// ============================================

router.post(
  "/login",
  loginRateLimiter,
  doubleCsrfProtection,
  validate(loginSchema),
  login
);

// ============================================
// LOGOUT
// ============================================

router.post(
  "/logout",
  doubleCsrfProtection,
  authenticate,
  logout
);

// ============================================
// CURRENT USER
// ============================================

router.get(
  "/me",
  authenticate,
  me
);

export default router;
