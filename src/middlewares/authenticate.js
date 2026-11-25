
import { createSupabaseClient } from "../config/supabase.js";
import { getUserById } from "../modules/auth/auth.service.js";
import { clearAuthCookies } from "../utils/cookies.js";

export async function authenticate(req, res, next) {
  try {
    const accessToken = req.cookies?.muya_access;

    if (!accessToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication required."
      });
    }

    const supabase = createSupabaseClient();

    // Validate the access token with Supabase Auth.
    const { data, error } = await supabase.auth.getUser(accessToken);

    if (error || !data.user) {
      clearAuthCookies(res);

      return res.status(401).json({
        success: false,
        message: "Your session is invalid or expired. Please log in again."
      });
    }

    const user = await getUserById(data.user.id);

    if (!user) {
      clearAuthCookies(res);

      return res.status(401).json({
        success: false,
        message: "User account not found."
      });
    }

    if (!data.user.email_confirmed_at || !user.emailVerified) {
      clearAuthCookies(res);

      return res.status(403).json({
        success: false,
        message: "Please verify your email before accessing this service."
      });
    }

    if (user.status === "SUSPENDED") {
      clearAuthCookies(res);

      return res.status(403).json({
        success: false,
        message: "Your account has been suspended."
      });
    }

    req.user = user;
    req.auth = {
      userId: data.user.id,
      accessToken
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireActiveAccount(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required."
    });
  }

  if (req.user.status !== "ACTIVE") {
    return res.status(403).json({
      success: false,
      message: "Your account must be active to access this service."
    });
  }

  return next();
}
