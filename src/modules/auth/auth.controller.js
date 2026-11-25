
import {
  registerUser,
  verifyEmail,
  loginUser,
  getUserById,
  logoutUser
} from "./auth.service.js";

import { asyncHandler } from "../../utils/asyncHandler.js";
import { AppError } from "../../utils/AppError.js";

import {
  setAuthCookies,
  clearAuthCookies
} from "../../utils/cookies.js";

// ============================================
// REGISTER
// ============================================

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.validated.body);

  res.status(201).json({
    success: true,
    message: "Registration successful. Please verify your email.",
    data: {
      user: result.user,
      requiresEmailVerification: true
    }
  });
});

// ============================================
// VERIFY EMAIL
// ============================================

export const verifyEmailController = asyncHandler(async (req, res) => {
  const result = await verifyEmail(
    req.validated.body.token_hash
  );

  res.status(200).json({
    success: true,
    message: "Email verified successfully.",
    data: {
      user: result.user,
      emailVerified: result.emailVerified
    }
  });
});

// ============================================
// LOGIN
// ============================================

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;

  const result = await loginUser(email, password);

  setAuthCookies(res, result.session);

  res.status(200).json({
    success: true,
    message: "Login successful.",
    data: {
      user: result.user
    }
  });
});

// ============================================
// LOGOUT
// ============================================

export const logout = asyncHandler(async (req, res) => {
  const accessToken = req.cookies?.muya_access;
  const refreshToken = req.cookies?.muya_refresh;

  try {
    await logoutUser(accessToken, refreshToken);
  } finally {
    clearAuthCookies(res);
  }

  res.status(200).json({
    success: true,
    message: "Logged out successfully."
  });
});

// ============================================
// CURRENT USER
// ============================================

export const me = asyncHandler(async (req, res) => {
  if (!req.user?.id) {
    throw new AppError("Authentication required.", 401);
  }

  const user = await getUserById(req.user.id);

  if (!user) {
    throw new AppError("User account not found.", 404);
  }

  res.status(200).json({
    success: true,
    data: { user }
  });
});
