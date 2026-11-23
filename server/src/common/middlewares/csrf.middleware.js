import { doubleCsrf } from "csrf-csrf";

import { CSRF_COOKIE_OPTION } from "../../configs/cookie.config.js";
import { ACCESS_COOKIE_NAME, CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from "../constants/index.js";

const getSessionIdentifier = (req) => {
  const accessToken = req.cookies[ACCESS_COOKIE_NAME];

  if (!accessToken) {
    return "anonymous";
  }

  return accessToken;
};

export const { doubleCsrfProtection, generateCsrfToken } = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET,
  getSessionIdentifier,
  cookieName: CSRF_COOKIE_NAME,
  cookieOptions: CSRF_COOKIE_OPTION,
  getCsrfTokenFromRequest: (req) => req.headers[CSRF_HEADER_NAME],
});
