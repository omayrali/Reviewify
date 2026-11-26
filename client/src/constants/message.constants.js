export const SHELL_MESSAGES = Object.freeze({
  OPEN_MENU: "Open menu",
  OPEN_PANEL: "Open side panel",
  MAIN_NAVIGATION: "Main navigation",
  SIDE_PANEL: "Side panel",
  LOG_OUT: "Log out",
  MENU: "Menu",
  BREADCRUMB: "Breadcrumb",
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
  EYEBROW: "Performance reviews",
  PANEL_TITLE: "Every review, one clear cycle.",
  PANEL_TEXT: "Goals, self-assessments and manager reviews move through the same cycle, so everyone knows what is due and when.",
  TITLE: "Log in",
  SUBTITLE: "Use your work email to pick up where you left off.",
  EMAIL_LABEL: "Work email",
  EMAIL_PLACEHOLDER: "name@company.com",
  PASSWORD_LABEL: "Password",
  PASSWORD_PLACEHOLDER: "Enter your password",
  SHOW_PASSWORD: "Show password",
  HIDE_PASSWORD: "Hide password",
  SUBMIT: "Log in",
  SUBMITTING: "Logging in",
  WELCOME: (fullName) => `Welcome back, ${fullName}`,
  FAILED: "We couldn't log you in",
  FOOTER: (year) => `© ${year} Reviewify`,
});

export const LOGIN_CYCLE_STAGES = Object.freeze(["Goals", "Self-assessment", "Manager review", "Complete"]);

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
