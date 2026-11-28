export const SHELL_MESSAGES = Object.freeze({
  OPEN_MENU: "Open menu",
  OPEN_PANEL: "Open side panel",
  MAIN_NAVIGATION: "Main navigation",
  SIDE_PANEL: "Side panel",
  LOG_OUT: "Log out",
  SETTINGS: "Settings",
  MENU: "Menu",
  MY_TEAM: "My team",
  MY_REVIEW: "My review",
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
  TITLE: "Log in",
  SUBTITLE: "Use your work email to continue.",
  EMAIL_LABEL: "Work email",
  EMAIL_PLACEHOLDER: "name@company.com",
  PASSWORD_LABEL: "Password",
  PASSWORD_PLACEHOLDER: "Enter your password",
  SUBMIT: "Log in",
  SUBMITTING: "Logging in",
  WELCOME: (fullName) => `Welcome back, ${fullName}`,
});

export const SETTINGS_MESSAGES = Object.freeze({
  DESCRIPTION: "Manage your account.",
});

export const CHANGE_PASSWORD_MESSAGES = Object.freeze({
  TITLE: "Change password",
  HINT: "You will be logged out on every device, including this one, and need to log in again with your new password.",
  CURRENT_LABEL: "Current password",
  NEW_LABEL: "New password",
  NEW_PLACEHOLDER: "At least 8 characters",
  CONFIRM_LABEL: "Confirm new password",
  SUBMIT: "Change password",
  SUBMITTING: "Changing password",
  CHANGED: "Password changed. Log in with your new password.",
});

export const VALIDATION_MESSAGES = Object.freeze({
  EMAIL_REQUIRED: "Email is required",
  EMAIL_INVALID: "Enter a valid email address",
  PASSWORD_REQUIRED: "Password is required",
  NEW_PASSWORD_REQUIRED: "New password is required",
  NEW_PASSWORD_TOO_SHORT: (min) => `Use at least ${min} characters`,
  NEW_PASSWORD_SAME: "New password must be different from the current one",
  CONFIRM_PASSWORD_REQUIRED: "Confirm your new password",
  PASSWORDS_DONT_MATCH: "Passwords don't match",
});

export const CONFIG_MESSAGES = Object.freeze({
  MISSING_API_URL: "VITE_API_BASE_URL is not set. Add it to client/.env and restart the dev server.",
});

export const ERROR_MESSAGES = Object.freeze({
  NETWORK: "Can't reach the server. Check your connection and try again.",
  SERVER: "Something went wrong on our side. Please try again in a moment.",
  UNKNOWN: "Something went wrong. Please try again.",
});

export const STATE_MESSAGES = Object.freeze({
  ERROR_TITLE: "Something went wrong",
  RETRY: "Try again",
  NO_ACTIVE_REVIEW_TITLE: "No active review right now",
  NO_ACTIVE_REVIEW_TEXT: "When HR opens a review cycle that includes you, it will show up here.",
});

export const DASHBOARD_MESSAGES = Object.freeze({
  GREETING: (greeting, firstName) => `${greeting}, ${firstName}`,
  CYCLE_LINE: (name, start, end) => `${name} · ${start} – ${end}`,
  ASSESSMENT_TITLE: "Self-assessment",
  STAGE_TITLE: "Review stage",
  DUE_ON: (date, days) => (days === 0 ? `Due today (${date})` : `Due ${date} · ${days} ${days === 1 ? "day" : "days"} left`),
  SUBMITTED_ON: (date) => `Submitted on ${date}`,
  CLOSED_ON: (date) => `Closed on ${date}`,
  PROGRESS: (done, total) => `${done} of ${total} sections complete`,
  START: "Start self-assessment",
  CONTINUE: "Continue self-assessment",
  VIEW: "View self-assessment",
  STAGE_DONE: "Done",
  STAGE_CURRENT: "Current",
  STAGE_UPCOMING: "Upcoming",
});

export const SELF_ASSESSMENT_MESSAGES = Object.freeze({
  DESCRIPTION: "Rate yourself on each criterion, then describe your achievements and challenges.",
  RATINGS_TITLE: "Ratings",
  CRITERION: "Criterion",
  YOUR_RATING: "Your rating",
  NOT_RATED: "Not rated",
  RATING_OPTION: (score, label) => `${score} – ${label}`,
  RATING_LABEL: (name) => `Rating for ${name}`,
  ANSWERS_TITLE: "Achievements and challenges",
  ACHIEVEMENTS_LABEL: "Achievements",
  ACHIEVEMENTS_HINT: "What did you deliver this cycle?",
  CHALLENGES_LABEL: "Challenges",
  CHALLENGES_HINT: "What slowed you down, and what would help next cycle?",
  CHARACTER_COUNT: (count, max) => `${count.toLocaleString()} / ${max.toLocaleString()}`,
  SAVE_DRAFT: "Save draft",
  SAVING: "Saving",
  SUBMIT: "Submit",
  SUBMITTING: "Submitting",
  DRAFT_SAVED: "Draft saved",
  SUBMITTED_TOAST: "Self-assessment submitted",
  CONFIRM_TITLE: "Submit your self-assessment?",
  CONFIRM_TEXT: "After you submit, you can't edit it unless your manager reopens it.",
  CONFIRM_CANCEL: "Cancel",
  CONFIRM_SUBMIT: "Submit",
  FIX_BEFORE_SUBMIT: "Finish these before submitting:",
  DEADLINE_LINE: (date, days) => (days === 0 ? `Due today (${date})` : `Due ${date} · ${days} ${days === 1 ? "day" : "days"} left`),
  LOCKED_SUBMITTED: (date) => `You submitted this on ${date}, so it can't be edited.`,
  LOCKED_DEADLINE: (date) => `The deadline passed on ${date}, so it can't be edited.`,
  REQUEST_REOPEN: "Request a reopen",
  RATE_REQUIRED: (name) => `Rate "${name}"`,
});

export const ASSESSMENT_VALIDATION_MESSAGES = Object.freeze({
  TEXT_TOO_LONG: (max) => `Keep it under ${max.toLocaleString()} characters`,
  ACHIEVEMENTS_REQUIRED: "Describe your achievements",
});

export const GOALS_MESSAGES = Object.freeze({
  DESCRIPTION: "Mark the outcome of each sub-goal before the goal's target date. Your manager verifies them after that.",
  TARGET_DATE: (date) => `Target date: ${date}`,
  LOCKED: "The target date has passed, so outcomes can't be changed.",
  SUB_GOAL: "Sub-goal",
  YOUR_OUTCOME: "Your outcome",
  MANAGER_OUTCOME: "Manager",
  NOT_MARKED: "Not marked",
  NOT_VERIFIED: "Not verified yet",
  CHOOSE_OUTCOME: "Choose an outcome",
  OUTCOME_LABEL: (title) => `Outcome for ${title}`,
  OUTCOME_SAVED: "Outcome saved",
  PROGRESS: (marked, total) => `${marked} of ${total} sub-goals marked`,
  EMPTY_TITLE: "No goals yet",
  EMPTY_TEXT: "Your manager hasn't set goals for this cycle yet.",
});

export const REOPEN_PAGE_MESSAGES = Object.freeze({
  DESCRIPTION: "If your self-assessment is locked and you need to change it, ask your manager to reopen it.",
  FORM_TITLE: "Ask to reopen your self-assessment",
  REASON_LABEL: "Reason",
  REASON_HINT: "Tell your manager what you want to change.",
  SEND: "Send request",
  SENDING: "Sending",
  SENT: "Reopen request sent",
  OPEN_TITLE: "Your self-assessment is still open",
  OPEN_TEXT: "You can keep editing it until the deadline, so there's nothing to reopen.",
  PENDING_TITLE: "Waiting for your manager",
  PENDING_TEXT: (date) => `You asked on ${date}. Your manager's decision will show up below.`,
  HISTORY_TITLE: "Your requests",
  HISTORY_EMPTY: "You haven't sent any reopen requests yet.",
  REQUESTED: "Requested",
  REASON: "Reason",
  STATUS: "Status",
  DECISION: "Decision",
  APPROVED_UNTIL: (date) => `Editable until ${date}`,
});

export const REOPEN_VALIDATION_MESSAGES = Object.freeze({
  REASON_REQUIRED: "Tell your manager why you need it reopened",
  REASON_LENGTH: (min, max) => `Write between ${min} and ${max.toLocaleString()} characters`,
});

export const EVIDENCE_UI_MESSAGES = Object.freeze({
  TITLE: (count, max) => `Evidence (${count} / ${max})`,
  HINT: (maxSize, maxFiles) => `PDF, Word or images · up to ${maxSize} MB each · ${maxFiles} files max`,
  CHOOSE_FILES: "Choose files",
  UPLOADING: "Uploading",
  UPLOADED: (count) => (count === 1 ? "File uploaded" : `${count} files uploaded`),
  LIMIT_REACHED: "You've attached the maximum number of files.",
  EMPTY: "No files attached.",
  FILE: "File",
  SIZE: "Size",
  OPEN: "Open",
  DELETE: "Delete",
  DELETED: "File deleted",
  WRONG_TYPE: (name) => `${name}: only PDF, Word and image files are allowed`,
  TOO_LARGE: (name, maxSize) => `${name}: larger than ${maxSize} MB`,
  OVER_LIMIT: (name, maxFiles) => `${name}: you can attach ${maxFiles} files in total`,
  CONFIRM_DELETE_TITLE: "Delete this file?",
  CONFIRM_DELETE_TEXT: (name) => `"${name}" will be removed from your self-assessment.`,
  CONFIRM_DELETE: "Delete",
  CANCEL: "Cancel",
  DELETING: "Deleting",
});

export const HISTORY_MESSAGES = Object.freeze({
  DESCRIPTION: "Every review cycle you've been part of, with your manager's final rating and comments.",
  CYCLE: "Cycle",
  DATES: "Dates",
  STATUS: "Status",
  RATING: "Overall rating",
  COMMENTS: "Manager's comments",
  LATE: "Late",
  RATING_VALUE: (rating, max, label) => `${rating} / ${max} – ${label}`,
  NOT_RATED: "Not rated yet",
  NO_COMMENTS: "—",
  EMPTY_TITLE: "No reviews yet",
  EMPTY_TEXT: "Your past and current review cycles will appear here.",
  SEARCH_LABEL: "Search by cycle name",
  SEARCH_PLACEHOLDER: "Search by cycle name",
  NO_MATCH_TITLE: "No reviews match this cycle name",
});

export const HR_DASHBOARD_MESSAGES = Object.freeze({
  DESCRIPTION: "How far each department is with its reviews.",
  CYCLE_FILTER: "Review cycle",
  ACTIVE_CYCLE: "Active cycle",
  DEPARTMENT: "Department",
  COMPLETED: "Completed",
  PROGRESS: "Progress",
  COMPLETED_OF: (completed, total) => `${completed} / ${total}`,
  PERCENT: (percent) => `${percent}%`,
  LATE: (count) => `${count} late`,
  SUMMARY: (total, completed, percent, late) =>
    `${completed} of ${total} reviews completed (${percent}%), ${late} late`,
  NO_ACTIVE_CYCLE_TITLE: "No active cycle",
  NO_ACTIVE_CYCLE_TEXT: "There is no active review cycle right now. Pick a closed cycle from the dropdown to see its results.",
  EMPTY_TITLE: "No departments in this cycle",
  EMPTY_TEXT: "This cycle has no departments with reviews yet.",
});

export const HR_REPORTS_MESSAGES = Object.freeze({
  DESCRIPTION: "Reviews that missed a deadline, by cycle, department and stage.",
  LATE_TITLE: "Late reviews",
  DEPARTMENT_FILTER: "Department",
  ALL_DEPARTMENTS: "All departments",
  STAGE_FILTER: "Stage",
  ALL_STAGES: "All",
  SELF_STAGE: "Self-assessment",
  MANAGER_STAGE: "Manager review",
  EMPLOYEE: "Employee",
  DEPARTMENT: "Department",
  STATUS: "Status",
  LATE_STAGE: "Late stage",
  SELF_LATE: "Self-assessment late",
  MANAGER_LATE: "Manager review late",
  NO_DEPARTMENT: "—",
  EMPTY_TITLE: "No late reviews",
  EMPTY_TEXT: "Every review matching these filters is on time.",
  HISTORY_TITLE: "Employee review history",
  EMPLOYEE_FILTER: "Employee",
  SELECT_EMPLOYEE: "Select an employee",
  PICK_EMPLOYEE_TITLE: "Pick an employee to see their review history",
  PICK_EMPLOYEE_TEXT: "Choose someone from the list above.",
});
