import { StatusCodes } from "http-status-codes";

import { ACCESS_COOKIE_NAME, AUTH_MESSAGES, REFRESH_COOKIE_NAME } from "../../common/constants/index.js";
import { generateCsrfToken } from "../../common/middlewares/csrf.middleware.js";
import { successRes } from "../../common/utils/response.util.js";
import { ACCESS_COOKIE_OPTION, REFRESH_COOKIE_OPTION } from "../../configs/cookie.config.js";
import * as authService from "./auth.service.js";

export const login = async (req, res) => {
  const { accessToken, refreshToken, employee } = await authService.login(req.body);

  res.cookie(ACCESS_COOKIE_NAME, accessToken, ACCESS_COOKIE_OPTION);
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTION);

  successRes({ res, status: StatusCodes.OK, message: AUTH_MESSAGES.LOGIN_SUCCESS, data: { employee } });
};

export const getCsrfToken = (req, res) => {
  const csrfToken = generateCsrfToken(req, res, { overwrite: true });

  successRes({ res, status: StatusCodes.OK, message: AUTH_MESSAGES.CSRF_TOKEN_CREATED, data: { csrfToken } });
};

export const getMe = async (req, res) => {
  const employee = await authService.getMe(req.user.id);

  successRes({ res, status: StatusCodes.OK, message: AUTH_MESSAGES.PROFILE_FETCHED, data: { employee } });
};
