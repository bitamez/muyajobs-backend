
import {
  createHmac,
  randomBytes,
  timingSafeEqual
} from "node:crypto";

import { env, isProduction } from "./env.js";

const cookieName = isProduction
  ? "__Host-muya.csrf"
  : "muya.csrf";

const cookieOptions = {
  httpOnly: false,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAME_SITE,
  path: "/",
  maxAge: 2 * 60 * 60 * 1000
};

const frontendOrigin = new URL(env.FRONTEND_URL).origin;

function signToken(nonce) {
  return createHmac("sha256", env.SESSION_SECRET)
    .update(nonce)
    .digest("base64url");
}

function createToken() {
  const nonce = randomBytes(32).toString("base64url");
  return `${nonce}.${signToken(nonce)}`;
}

function isValidToken(token) {
  if (typeof token !== "string") {
    return false;
  }

  const parts = token.split(".");

  if (parts.length !== 2) {
    return false;
  }

  const [nonce, signature] = parts;

  if (!nonce || !signature) {
    return false;
  }

  const expected = Buffer.from(signToken(nonce));
  const received = Buffer.from(signature);

  if (expected.length !== received.length) {
    return false;
  }

  return timingSafeEqual(expected, received);
}

// GET /api/auth/csrf
export function generateCsrfToken(req, res) {
  const origin = req.get("origin");

  if (!origin || origin !== frontendOrigin) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed."
    });
  }

  const token = createToken();

  res.cookie(cookieName, token, cookieOptions);

  return res.status(200).json({
    success: true,
    data: {
      csrfToken: token
    }
  });
}

export function doubleCsrfProtection(req, res, next) {
  try {
    const origin = req.get("origin");

    if (!origin || origin !== frontendOrigin) {
      return res.status(403).json({
        success: false,
        message: "Request origin is not allowed."
      });
    }

    const cookieToken = req.cookies?.[cookieName];
    const headerToken = req.get("x-csrf-token");

    if (
      !cookieToken ||
      !headerToken ||
      cookieToken !== headerToken ||
      !isValidToken(cookieToken)
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid or missing CSRF token."
      });
    }

    return next();
  } catch (error) {
    return next(error);
  }
}
