import { SEVEN_DAYS, THIRTY_MINUTES } from "../common/constants/index.js";

const isDevelopment = process.env.NODE_ENV === "development";

const baseCookieOptions = {
  httpOnly: true,
  secure: !isDevelopment,
  sameSite: isDevelopment ? "lax" : "none",
  path: "/",
};

export const ACCESS_COOKIE_OPTION = {
  ...baseCookieOptions,
  maxAge: THIRTY_MINUTES,
};

export const REFRESH_COOKIE_OPTION = {
  ...baseCookieOptions,
  maxAge: SEVEN_DAYS,
};

export const CSRF_COOKIE_OPTION = baseCookieOptions;
