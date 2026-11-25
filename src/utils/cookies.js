
import { env } from "../config/env.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAME_SITE,
  path: "/"
};

export function setAuthCookies(res, session) {
  res.cookie("muya_access", session.access_token, {
    ...cookieOptions,
    maxAge: session.expires_in * 1000
  });

  res.cookie("muya_refresh", session.refresh_token, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export function clearAuthCookies(res) {
  res.clearCookie("muya_access", cookieOptions);
  res.clearCookie("muya_refresh", cookieOptions);
}
