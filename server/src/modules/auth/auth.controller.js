import { StatusCodes } from "http-status-codes";

import {
  ACCESS_COOKIE_NAME,
  AUTH_MESSAGES,
  CSRF_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from "../../common/constants/index.js";
import { generateCsrfToken } from "../../common/middlewares/csrf.middleware.js";
import { successRes } from "../../common/utils/response.util.js";
import {
  ACCESS_COOKIE_OPTION,
  CSRF_COOKIE_OPTION,
  REFRESH_COOKIE_OPTION,
} from "../../configs/cookie.config.js";
import * as authService from "./auth.service.js";

export const login = async (req, res) => {
  const { accessToken, refreshToken, employee } = await authService.login(
    req.body,
  );

  res.cookie(ACCESS_COOKIE_NAME, accessToken, ACCESS_COOKIE_OPTION);
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTION);

  successRes({
    res,
    status: StatusCodes.OK,
    message: AUTH_MESSAGES.LOGIN_SUCCESS,
    data: { employee },
  });
};

export const getCsrfToken = (req, res) => {
  const csrfToken = generateCsrfToken(req, res, { overwrite: true });

  successRes({
    res,
    status: StatusCodes.OK,
    message: AUTH_MESSAGES.CSRF_TOKEN_CREATED,
    data: { csrfToken },
  });
};

export const getMe = async (req, res) => {
  const employee = await authService.getMe(req.user.id);

  successRes({
    res,
    status: StatusCodes.OK,
    message: AUTH_MESSAGES.PROFILE_FETCHED,
    data: { employee },
  });
};

export const refresh = async (req, res) => {
  const { accessToken, refreshToken } = await authService.refresh(
    req.cookies[REFRESH_COOKIE_NAME],
  );

  res.cookie(ACCESS_COOKIE_NAME, accessToken, ACCESS_COOKIE_OPTION);
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTION);

  successRes({
    res,
    status: StatusCodes.OK,
    message: AUTH_MESSAGES.TOKENS_REFRESHED,
  });
};

const clearAuthCookies = (res) => {
  res.clearCookie(ACCESS_COOKIE_NAME, ACCESS_COOKIE_OPTION);
  res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTION);
  res.clearCookie(CSRF_COOKIE_NAME, CSRF_COOKIE_OPTION);
};

export const logout = async (req, res) => {
  await authService.logout(req.cookies[REFRESH_COOKIE_NAME]);

  clearAuthCookies(res);

  successRes({ res, status: StatusCodes.OK, message: AUTH_MESSAGES.LOGOUT_SUCCESS });
};

export const changePassword = async (req, res) => {
  await authService.changePassword({
    employeeId: req.user.id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });

  clearAuthCookies(res);

  successRes({ res, status: StatusCodes.OK, message: AUTH_MESSAGES.PASSWORD_CHANGED });
};
