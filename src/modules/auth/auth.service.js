
import { env } from "../../config/env.js";
import { prisma } from "../../lib/prisma.js";
import { createSupabaseClient } from "../../config/supabase.js";
import { AppError } from "../../utils/AppError.js";

// ============================================
// FORMAT USER
// ============================================

function formatUser(profile) {
  return {
    id: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    role: profile.role,
    status: profile.status,
    emailVerified: profile.email_verified,
    phoneVerified: profile.phone_verified,
    profileImage: profile.profile_image,
    preferredLanguage: profile.preferred_language,
    createdAt: profile.created_at
  };
}

// ============================================
// FIND PROFILE
// ============================================

async function findProfile(userId) {
  return prisma.profiles.findUnique({
    where: { id: userId }
  });
}

// ============================================
// REGISTER USER
// ============================================

export async function registerUser(data) {
  const supabase = createSupabaseClient();

  const { data: result, error } = await supabase.auth.signUp({
    email: data.email.toLowerCase(),
    password: data.password,
    options: {
      emailRedirectTo: `${env.FRONTEND_URL}/auth/verify-email`,
      data: {
        full_name: data.fullName.trim()
      }
    }
  });

  if (error) {
    throw new AppError(
      "Unable to complete registration. Please check your details and try again.",
      400
    );
  }

  if (!result.user) {
    throw new AppError(
      "Registration could not be completed.",
      400
    );
  }

  const profile = await findProfile(result.user.id);

  if (!profile) {
    throw new AppError(
      "Your account was created, but your profile is not available yet. Please contact support.",
      500
    );
  }

  return {
    user: formatUser(profile),
    requiresEmailVerification: true
  };
}

// ============================================
// VERIFY EMAIL
// ============================================

export async function verifyEmail(tokenHash) {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: "email"
  });

  if (
    error ||
    !data.user ||
    !data.user.email_confirmed_at
  ) {
    throw new AppError(
      "Email verification failed. The link may be invalid or expired.",
      400
    );
  }

  const profile = await findProfile(data.user.id);

  if (!profile) {
    throw new AppError(
      "Your account profile could not be found. Please contact support.",
      404
    );
  }

  if (!profile.email_verified) {
    throw new AppError(
      "Your email confirmation is being processed. Please try again shortly.",
      409
    );
  }

  return {
    user: formatUser(profile),
    emailVerified: true
  };
}

// ============================================
// REQUEST PASSWORD RESET
// ============================================

export async function requestPasswordReset(email) {
  const supabase = createSupabaseClient();

  const { error } = await supabase.auth.resetPasswordForEmail(
    email.toLowerCase(),
    {
      redirectTo: `${env.FRONTEND_URL}/auth/reset-password`
    }
  );

  if (error) {
    throw new AppError(
      "Unable to process your password reset request. Please try again.",
      400
    );
  }

  return {
    message:
      "If an account exists with that email, a password recovery link will be sent."
  };
}

// ============================================
// RESET USER PASSWORD
// ============================================

export async function resetUserPassword(
  accessToken,
  refreshToken,
  newPassword
) {
  const supabase = createSupabaseClient();

  // Establish the recovery session.
  const { data: sessionData, error: sessionError } =
    await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken
    });

  if (sessionError || !sessionData.user) {
    throw new AppError(
      "Recovery link is invalid or expired. Please request a new one.",
      400
    );
  }

  // Update the user's password.
  const { error: updateError } =
    await supabase.auth.updateUser({
      password: newPassword
    });

  if (updateError) {
    throw new AppError(
      "Unable to update your password. Please try again.",
      400
    );
  }

  // Revoke all active refresh-token sessions.
  const { error: signOutError } =
    await supabase.auth.signOut({
      scope: "global"
    });

  return {
    success: true,
    sessionsRevoked: !signOutError,
    message: "Your password has been reset successfully."
  };
}

// ============================================
// LOGIN USER
// ============================================

export async function loginUser(email, password) {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.toLowerCase(),
    password
  });

  if (error || !data.user || !data.session) {
    throw new AppError(
      "Invalid email or password.",
      401
    );
  }

  const profile = await findProfile(data.user.id);

  if (!profile) {
    throw new AppError(
      "User profile not found.",
      403
    );
  }

  if (profile.status === "SUSPENDED") {
    throw new AppError(
      "Your account has been suspended. Please contact support.",
      403
    );
  }

  if (
    !profile.email_verified ||
    !data.user.email_confirmed_at
  ) {
    throw new AppError(
      "Please verify your email before logging in.",
      403
    );
  }

  await prisma.profiles.update({
    where: { id: profile.id },
    data: {
      last_login: new Date()
    }
  });

  return {
    user: formatUser(profile),
    session: {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in
    }
  };
}

// ============================================
// GET USER BY ID
// ============================================

export async function getUserById(userId) {
  const profile = await findProfile(userId);

  if (!profile) {
    return null;
  }

  return formatUser(profile);
}

// ============================================
// LOGOUT USER
// ============================================

export async function logoutUser(accessToken, refreshToken) {
  if (!accessToken || !refreshToken) {
    return;
  }

  const supabase = createSupabaseClient();

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken
  });

  if (sessionError) {
    return;
  }

  await supabase.auth.signOut({
    scope: "local"
  });
}
