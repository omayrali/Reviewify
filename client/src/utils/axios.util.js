import axios from "axios";

import {
  API_BASE_URL,
  API_TIMEOUT_MS,
  CONFIG_MESSAGES,
  CSRF_ERROR_MESSAGE,
  CSRF_HEADER_NAME,
  HTTP_STATUS,
  SAFE_HTTP_METHODS,
} from "@/constants";

if (!API_BASE_URL) {
  console.error(CONFIG_MESSAGES.MISSING_API_URL);
}

const baseConfig = {
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  withCredentials: true,
};

export const apiClient = axios.create(baseConfig);
export const sessionClient = axios.create(baseConfig);

const sessionHandlers = {
  fetchCsrfToken: null,
  refreshSession: null,
  onSessionExpired: null,
};

export const setSessionHandlers = (handlers) => {
  Object.assign(sessionHandlers, handlers);
};

let csrfToken = null;
let csrfTokenPromise = null;
let refreshPromise = null;

export const clearCsrfToken = () => {
  csrfToken = null;
};

const getCsrfToken = async () => {
  if (csrfToken) {
    return csrfToken;
  }

  if (!csrfTokenPromise) {
    csrfTokenPromise = sessionHandlers.fetchCsrfToken().finally(() => {
      csrfTokenPromise = null;
    });
  }

  csrfToken = await csrfTokenPromise;
  return csrfToken;
};

const refreshSessionOnce = () => {
  if (!refreshPromise) {
    refreshPromise = sessionHandlers
      .refreshSession()
      .then(clearCsrfToken)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

const attachCsrfToken = async (config) => {
  const method = (config.method ?? "get").toLowerCase();

  if (SAFE_HTTP_METHODS.includes(method)) {
    return config;
  }

  config.headers[CSRF_HEADER_NAME] = await getCsrfToken();
  return config;
};

const isCsrfError = (error) => {
  const { response } = error;

  return response?.status === HTTP_STATUS.FORBIDDEN && response.data?.message === CSRF_ERROR_MESSAGE;
};

const isUnauthorized = (error) => {
  return error.response?.status === HTTP_STATUS.UNAUTHORIZED;
};

const retryAfterSessionError = async (error) => {
  const originalRequest = error.config;

  if (!originalRequest || originalRequest.hasRetried) {
    return Promise.reject(error);
  }

  if (isCsrfError(error)) {
    originalRequest.hasRetried = true;
    clearCsrfToken();
    return apiClient(originalRequest);
  }

  if (!isUnauthorized(error) || originalRequest.skipSessionRefresh) {
    return Promise.reject(error);
  }

  originalRequest.hasRetried = true;

  try {
    await refreshSessionOnce();
  } catch (refreshError) {
    sessionHandlers.onSessionExpired?.();
    return Promise.reject(refreshError);
  }

  return apiClient(originalRequest);
};

apiClient.interceptors.request.use(attachCsrfToken);
sessionClient.interceptors.request.use(attachCsrfToken);

apiClient.interceptors.response.use((response) => response, retryAfterSessionError);
