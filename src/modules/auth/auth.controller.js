
import {
  registerUser,
  verifyEmail,
  loginUser,
  getUserById,
  logoutUser,
  requestPasswordReset,
  resetUserPassword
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
// REQUEST PASSWORD RESET
// ============================================

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.validated.body;

  const result = await requestPasswordReset(email);

  res.status(200).json({
    success: true,
    message: result.message
  });
});

// ============================================
// RESET PASSWORD
// ============================================

export const resetPassword = asyncHandler(async (req, res) => {
  const {
    access_token,
    refresh_token,
    password
  } = req.validated.body;

  const result = await resetUserPassword(
    access_token,
    refresh_token,
    password
  );

  res.status(200).json({
    success: true,
    message: result.message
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

// ============================================
// VERIFY EMAIL FROM SUPABASE EMAIL LINK
// ============================================

export const verifyEmailFromLink = asyncHandler(async (req, res) => {
  const tokenHash = req.query.token_hash;

  if (
    typeof tokenHash !== "string" ||
    tokenHash.length < 20 ||
    tokenHash.length > 2048
  ) {
    return res.status(400).send(`
      <h2>Invalid verification link</h2>
      <p>Please request a new verification email.</p>
    `);
  }

  try {
    await verifyEmail(tokenHash);

    return res.status(200).send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Muya Jobs - Email Verified</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
        </head>
        <body style="font-family: Arial; text-align: center; padding: 50px;">
          <h1>Email Verified Successfully!</h1>
          <p>Your Muya Jobs account email has been confirmed.</p>
          <p>You can now log in when the application is ready.</p>
        </body>
      </html>
    `);
  } catch {
    return res.status(400).send(`
      <h2>Email verification failed</h2>
      <p>Your link may have expired or already been used.</p>
      <p>Please request a new verification email.</p>
    `);
  }
});
