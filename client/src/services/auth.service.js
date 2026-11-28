import { getResponseData } from "@/utils/api.util";
import {
  apiClient,
  clearCsrfToken,
  sessionClient,
  setSessionHandlers,
} from "@/utils/axios.util";

export const AUTH_ENDPOINTS = Object.freeze({
  CSRF_TOKEN: "/auth/csrf-token",
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout",
  REFRESH: "/auth/refresh",
  ME: "/auth/me",
  PASSWORD: "/auth/password",
});

export const fetchCsrfToken = async () => {
  const response = await sessionClient.get(AUTH_ENDPOINTS.CSRF_TOKEN);
  const { csrfToken } = getResponseData(response);

  return csrfToken;
};

export const refreshSession = async () => {
  await sessionClient.post(AUTH_ENDPOINTS.REFRESH);
};

export const login = async ({ email, password }) => {
  const response = await apiClient.post(
    AUTH_ENDPOINTS.LOGIN,
    { email, password },
    { skipSessionRefresh: true },
  );
  const { employee } = getResponseData(response);

  clearCsrfToken();
  return employee;
};

export const getCurrentUser = async () => {
  const response = await apiClient.get(AUTH_ENDPOINTS.ME);
  const { employee } = getResponseData(response);

  return employee;
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  await apiClient.patch(
    AUTH_ENDPOINTS.PASSWORD,
    { currentPassword, newPassword },
    { skipSessionRefresh: true },
  );

  clearCsrfToken();
};

export const logout = async () => {
  try {
    await apiClient.post(AUTH_ENDPOINTS.LOGOUT, null, {
      skipSessionRefresh: true,
    });
  } finally {
    clearCsrfToken();
  }
};

setSessionHandlers({ fetchCsrfToken, refreshSession });
