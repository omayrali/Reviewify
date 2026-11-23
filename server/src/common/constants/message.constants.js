export const AUTH_MESSAGES = Object.freeze({
  INVALID_CREDENTIALS: "Invalid email or password",
  AUTHENTICATION_REQUIRED: "Authentication required",
  FORBIDDEN: "You don't have permission to access this resource",
  LOGIN_SUCCESS: "Logged in successfully",
  CSRF_TOKEN_CREATED: "CSRF token created",
  INVALID_CSRF_TOKEN: "Invalid or missing CSRF token",
  PROFILE_FETCHED: "Profile fetched successfully",
  ACCOUNT_NOT_FOUND: "Account not found or deactivated",
  SESSION_EXPIRED: "Session expired, please log in again",
  TOKENS_REFRESHED: "Tokens refreshed successfully",
  LOGOUT_SUCCESS: "Logged out successfully",
  PASSWORD_REQUIRED: "Password is required",
  CURRENT_PASSWORD_REQUIRED: "Current password is required",
  NEW_PASSWORD_TOO_SHORT: "New password must be at least 8 characters",
  CURRENT_PASSWORD_INCORRECT: "Current password is incorrect",
  NEW_PASSWORD_SAME: "New password must be different from the current password",
  PASSWORD_CHANGED: "Password changed successfully",
});

export const EMAIL_MESSAGES = Object.freeze({
  SERVICE_READY: "Email service is ready",
  SERVICE_ERROR: "Email service error",
  SENT: "Email sent",
  SEND_FAILED: "Failed to send email",
});
