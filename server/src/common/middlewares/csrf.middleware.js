import { doubleCsrf } from "csrf-csrf";
import jwt from "jsonwebtoken";

import { CSRF_COOKIE_OPTION } from "../../configs/cookie.config.js";
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME, REFRESH_COOKIE_NAME } from "../constants/index.js";

const getSessionIdentifier = (req) => {
  const refreshToken = req.cookies[REFRESH_COOKIE_NAME];

  if (!refreshToken) {
    return "anonymous";
  }

  const decoded = jwt.decode(refreshToken);

  if (!decoded || !decoded.sid) {
    return "anonymous";
  }

  return decoded.sid;
};

export const { doubleCsrfProtection, generateCsrfToken } = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET,
  getSessionIdentifier,
  cookieName: CSRF_COOKIE_NAME,
  cookieOptions: CSRF_COOKIE_OPTION,
  getCsrfTokenFromRequest: (req) => req.headers[CSRF_HEADER_NAME],
});
