export const SHELL_MESSAGES = Object.freeze({
  OPEN_MENU: "Open menu",
  OPEN_PANEL: "Open side panel",
  MAIN_NAVIGATION: "Main navigation",
  SIDE_PANEL: "Side panel",
  LOG_OUT: "Log out",
});

export const HELP_MESSAGES = Object.freeze({
  BUTTON: "Help",
  TITLE: "Need help?",
  DESCRIPTION: "Questions about your review, goals or deadlines go to your manager. For account or cycle problems, contact your HR team.",
});

export const LOADING_MESSAGES = Object.freeze({
  SESSION: "Checking your session",
});

export const LOGIN_MESSAGES = Object.freeze({
  TITLE: "Log in to Reviewify",
  SUBTITLE: "Use your work email to continue with your review.",
  EMAIL_LABEL: "Email",
  PASSWORD_LABEL: "Password",
  SUBMIT: "Log in",
  SUBMITTING: "Logging in",
  WELCOME: (fullName) => `Welcome back, ${fullName}`,
  FAILED: "Login failed",
});

export const VALIDATION_MESSAGES = Object.freeze({
  EMAIL_REQUIRED: "Email is required",
  EMAIL_INVALID: "Enter a valid email address",
  PASSWORD_REQUIRED: "Password is required",
});

export const CONFIG_MESSAGES = Object.freeze({
  MISSING_API_URL: "VITE_API_BASE_URL is not set. Add it to client/.env and restart the dev server.",
});

export const ERROR_MESSAGES = Object.freeze({
  NETWORK: "Can't reach the server. Check your connection and try again.",
  UNKNOWN: "Something went wrong. Please try again.",
});
