export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const API_TIMEOUT_MS = 15000;

export const CSRF_HEADER_NAME = "x-csrf-token";

export const SAFE_HTTP_METHODS = Object.freeze(["get", "head", "options"]);

export const HTTP_STATUS = Object.freeze({
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
});

export const CSRF_ERROR_MESSAGE = "Invalid or missing CSRF token";

export const ROUTE_NOT_FOUND_PATTERN = /^Cannot (GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS) /;
