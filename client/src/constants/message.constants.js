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
  CYCLE_DATES: (start, end) => `${start} – ${end}`,
  STAGE_TITLE: "Where your review is",
  DEADLINE_TITLE: "Self-assessment deadline",
  DAYS_LEFT: (days) => (days === 1 ? "day left" : "days left"),
  DUE_TODAY: "Due today",
  DEADLINE_PASSED: "Deadline passed",
  SUBMITTED_ON: (date) => `Submitted on ${date}`,
  DUE_ON: (date) => `Due ${date}`,
  CLOSED_ON: (date) => `Closed on ${date}`,
  HINT_IN_PROGRESS: "You can keep editing until the end of that day.",
  HINT_SUBMITTED: "Your manager reviews it next.",
  HINT_CLOSED: "Ask your manager to reopen it if you need changes.",
  ASSESSMENT_TITLE: "Your self-assessment",
  PROGRESS: (done, total) => `${done} of ${total} sections complete`,
  START: "Start self-assessment",
  CONTINUE: "Continue self-assessment",
  VIEW: "View your submission",
  REQUEST_REOPEN: "Request a reopen",
  LOCKED: "Locked",
  OPEN_FOR_EDITING: "Open for editing",
  READ_ONLY_SUBMITTED: (date) => `Read-only · submitted ${date}`,
  READ_ONLY_CLOSED: (date) => `Read-only · closed ${date}`,
  STAGE_LABEL: "Review stage",
});

export const SELF_ASSESSMENT_MESSAGES = Object.freeze({
  DESCRIPTION: "Rate yourself on each criterion, then describe what you achieved and what got in your way.",
  RATINGS_TITLE: "Rate yourself",
  RATINGS_HINT: "1 is needs improvement, 5 is outstanding.",
  NOT_RATED: "Not rated yet",
  ACHIEVEMENTS_LABEL: "Achievements",
  ACHIEVEMENTS_HINT: "What did you deliver this cycle? Results, projects, and impact.",
  CHALLENGES_LABEL: "Challenges",
  CHALLENGES_HINT: "What slowed you down, and what would help next cycle?",
  CHARACTER_COUNT: (count, max) => `${count.toLocaleString()} / ${max.toLocaleString()}`,
  SAVE_DRAFT: "Save draft",
  SAVING: "Saving",
  SUBMIT: "Submit",
  SUBMITTING: "Submitting",
  SAVED_NEVER: "Not saved yet",
  SAVED_JUST_NOW: "All changes saved",
  UNSAVED: "Unsaved changes",
  DRAFT_SAVED: "Draft saved",
  SUBMITTED_TOAST: "Self-assessment submitted",
  SUBMITTED_TOAST_TEXT: "Your manager can now review it.",
  CONFIRM_TITLE: "Submit your self-assessment?",
  CONFIRM_TEXT: "After you submit, you can't edit it unless your manager reopens it.",
  CONFIRM_CANCEL: "Keep editing",
  CONFIRM_SUBMIT: "Yes, submit",
  FIX_BEFORE_SUBMIT: "Finish these before submitting",
  LOCKED_SUBMITTED_TITLE: "Submitted and locked",
  LOCKED_SUBMITTED_TEXT: (date) => `You submitted this on ${date}. Your manager will review it next.`,
  LOCKED_DEADLINE_TITLE: "The deadline has passed",
  LOCKED_DEADLINE_TEXT: (date) => `The self-assessment closed on ${date}. Ask your manager to reopen it if you need changes.`,
  RATE_REQUIRED: (name) => `Rate "${name}"`,
  READ_ONLY: "Read-only",
  LOCKED_DESCRIPTION: "This self-assessment is locked. Your answers are shown below exactly as they were saved.",
  LOCKED_FOOTER_SUBMITTED: "Locked because you submitted it. Only your manager can reopen it.",
  LOCKED_FOOTER_CLOSED: "Locked because the deadline passed. Only your manager can reopen it.",
  NO_ANSWER: "No answer was given.",
  SCORE_OUT_OF: (score, max) => `${score} / ${max}`,
});

export const ASSESSMENT_VALIDATION_MESSAGES = Object.freeze({
  TEXT_TOO_LONG: (max) => `Keep it under ${max.toLocaleString()} characters`,
  ACHIEVEMENTS_REQUIRED: "Describe your achievements",
});

export const GOALS_MESSAGES = Object.freeze({
  DESCRIPTION: "Mark how each sub-goal went before its goal's target date. Your manager verifies them after that.",
  SUMMARY_GOALS: "Goals",
  SUMMARY_MARKED: "Sub-goals marked",
  SUMMARY_VERIFIED: "Verified by your manager",
  OUT_OF: (done, total) => `${done} / ${total}`,
  TARGET_IN: (date, days) => (days === 0 ? `Target ${date} · today` : `Target ${date} · ${days} ${days === 1 ? "day" : "days"} left`),
  TARGET_LOCKED: (date) => `Target ${date} · locked`,
  SUB_GOALS: "Sub-goals",
  YOUR_OUTCOME: "Your outcome",
  MANAGER_VERIFIED: "Manager verified",
  OUTCOME_SAVED: "Outcome saved",
  SAVING: "Saving",
  LOCKED_NOTE: "The target date has passed, so these outcomes are read-only. Your manager verifies them next.",
  PROGRESS: (marked, total) => `${marked} of ${total} sub-goals marked`,
  EMPTY_TITLE: "No goals yet",
  EMPTY_TEXT: "Your manager hasn't set goals for this cycle. They'll appear here when they do.",
  OUTCOME_GROUP: (title) => `Outcome for ${title}`,
});

export const REOPEN_PAGE_MESSAGES = Object.freeze({
  DESCRIPTION: "If your self-assessment is locked and you need to change it, ask your manager to reopen it.",
  FORM_TITLE: "Ask to reopen your self-assessment",
  LOCKED_SUBMITTED: (date) => `Locked because you submitted it on ${date}.`,
  LOCKED_DEADLINE: (date) => `Locked because the deadline passed on ${date}.`,
  REASON_LABEL: "Why do you need it reopened?",
  REASON_HINT: "Tell your manager what you want to change. They'll see this when they decide.",
  REASON_PLACEHOLDER: "For example: I forgot to add the results of the client project I finished last week.",
  SEND: "Send request",
  SENDING: "Sending",
  SENT: "Reopen request sent",
  SENT_TEXT: "Your manager will approve or reject it.",
  SEND_FAILED: "We couldn't send your request",
  OPEN_TITLE: "Your self-assessment is still open",
  OPEN_TEXT: "You can keep editing it until the deadline, so there's nothing to reopen.",
  OPEN_LINK: "Go to your self-assessment",
  PENDING_TITLE: "Waiting for your manager",
  PENDING_TEXT: (date) => `You asked on ${date}. Your manager's decision will show up here.`,
  HISTORY_TITLE: "Your requests",
  HISTORY_EMPTY: "You haven't asked to reopen this self-assessment yet.",
  REQUESTED_ON: (date) => `Requested ${date}`,
  APPROVED_UNTIL: (date) => `Approved · you could edit until ${date}`,
  DECIDED_ON: (date) => `Decided ${date}`,
});

export const REOPEN_VALIDATION_MESSAGES = Object.freeze({
  REASON_REQUIRED: "Tell your manager why you need it reopened",
  REASON_LENGTH: (min, max) => `Write between ${min} and ${max.toLocaleString()} characters`,
});

export const EVIDENCE_UI_MESSAGES = Object.freeze({
  TITLE: "Evidence",
  COUNT: (count, max) => `${count} / ${max} files`,
  HINT: (maxSize, maxFiles) => `PDF, Word or images · up to ${maxSize} MB each · ${maxFiles} files max`,
  DROP_TITLE: "Drag files here or",
  BROWSE: "browse",
  DROP_ACTIVE: "Drop to upload",
  LIMIT_REACHED: "You've attached the maximum number of files. Delete one to add another.",
  EMPTY_LOCKED: "No evidence was attached.",
  UPLOADING_COUNT: (count) => (count === 1 ? "Uploading 1 file…" : `Uploading ${count} files…`),
  UPLOADED: (count) => (count === 1 ? "File uploaded" : `${count} files uploaded`),
  UPLOAD_FAILED: "Upload failed",
  OPEN: "Open",
  DELETE: "Delete",
  DELETED: "File deleted",
  OPEN_FAILED: "We couldn't open this file",
  REJECTED_TITLE: "Some files weren't added",
  WRONG_TYPE: (name) => `${name}: only PDF, Word and image files are allowed`,
  TOO_LARGE: (name, maxSize) => `${name}: larger than ${maxSize} MB`,
  OVER_LIMIT: (name, maxFiles) => `${name}: you can attach ${maxFiles} files in total`,
  CONFIRM_DELETE_TITLE: "Delete this file?",
  CONFIRM_DELETE_TEXT: (name) => `"${name}" will be removed from your self-assessment.`,
  CONFIRM_DELETE: "Delete file",
  CANCEL: "Cancel",
  DELETING: "Deleting",
  FILE_ACTIONS: (name) => `Actions for ${name}`,
});

export const HISTORY_MESSAGES = Object.freeze({
  DESCRIPTION: "Every review cycle you've been part of, with your manager's final rating and comments.",
  SUMMARY_REVIEWS: "Reviews",
  SUMMARY_COMPLETED: "Completed",
  SUMMARY_AVERAGE: "Average rating",
  SUMMARY_TREND: "Rating over time",
  NO_RATING_YET: "—",
  OUT_OF: (value, max) => `${value} / ${max}`,
  TREND_EMPTY: "Shows once a review is completed",
  CURRENT_CYCLE: "Current cycle",
  LATE: "Late",
  OVERALL_RATING: "Overall rating",
  NOT_RATED_YET: "Not rated yet",
  NOT_RATED_HINT: "Your manager's rating appears here once the review is completed.",
  MANAGER_COMMENTS: "Manager's comments",
  EMPTY_TITLE: "No reviews yet",
  EMPTY_TEXT: "Your past and current review cycles will appear here.",
  TREND_LABEL: (ratings) => `Overall ratings from oldest to newest: ${ratings.join(", ")}`,
});
