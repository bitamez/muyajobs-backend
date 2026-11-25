import { Router } from "express";

import {
  register,
  verifyEmailController,
  login,
  logout,
  me
} from "./auth.controller.js";

import {
  registerSchema,
  verifyEmailSchema,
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

// Obtain CSRF token before authentication operations.
router.get("/csrf", generateCsrfToken);

// Registration
router.post(
  "/register",
  authRateLimiter,
  doubleCsrfProtection,
  validate(registerSchema),
  register
);

// Email verification
router.post(
  "/verify-email",
  authRateLimiter,
  doubleCsrfProtection,
  validate(verifyEmailSchema),
  verifyEmailController
);

// Login
router.post(
  "/login",
  loginRateLimiter,
  doubleCsrfProtection,
  validate(loginSchema),
  login
);

// Logout
router.post(
  "/logout",
  doubleCsrfProtection,
  authenticate,
  logout
);

// Current authenticated user.
// Pending users can access this route to check their account status.
router.get(
  "/me",
  authenticate,
  me
);

export default router;
