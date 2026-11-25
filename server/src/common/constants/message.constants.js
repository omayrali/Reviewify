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

export const ACCESS_MESSAGES = Object.freeze({
  REVIEW_ACCESS_DENIED: "You don't have access to this review",
});

export const SELF_ASSESSMENT_MESSAGES = Object.freeze({
  REVIEW_NOT_FOUND: "Review not found",
  FETCHED: "Self-assessment fetched successfully",
  DRAFT_SAVED: "Self-assessment draft saved",
  SUBMITTED: "Self-assessment submitted",
  NOT_EDITABLE: "This self-assessment can no longer be edited",
  INVALID_CRITERIA: "Some criteria don't belong to this review's cycle",
  DUPLICATE_CRITERIA: "Each criterion can only be rated once",
  MISSING_RATINGS: "Every criterion must be rated before submitting",
  ACHIEVEMENTS_REQUIRED: "Achievements are required before submitting",
  SCORE_RANGE: "Score must be a whole number from 1 to 5",
  TEXT_TOO_LONG: "Text must be at most 5000 characters",
});

export const ACTIVITY_MESSAGES = Object.freeze({
  SAVE_FAILED: "Failed to save activity log",
  SELF_ASSESSMENT_DRAFT_SAVED: "Self-assessment draft saved",
  SELF_ASSESSMENT_SUBMITTED: "Self-assessment submitted",
  EVIDENCE_UPLOADED: "Evidence uploaded",
  EVIDENCE_DELETED: "Evidence deleted",
  GOAL_CREATED: "Goal created",
  GOAL_UPDATED: "Goal updated",
  GOAL_DELETED: "Goal deleted",
  DEPARTMENT_CREATED: "Department created",
  DEPARTMENT_UPDATED: "Department updated",
  DEPARTMENT_DELETED: "Department deleted",
  EMPLOYEE_CREATED: "Employee created",
  EMPLOYEE_UPDATED: "Employee updated",
  EMPLOYEE_DEACTIVATED: "Employee deactivated",
});

export const EVIDENCE_MESSAGES = Object.freeze({
  UPLOADED: "Evidence uploaded successfully",
  LINK_CREATED: "Download link created",
  DELETED: "Evidence deleted successfully",
  NOT_FOUND: "Evidence file not found",
  NO_FILES: "Attach at least one file",
  TOO_MANY_FILES: "A self-assessment can have at most 5 evidence files",
  S3_DELETE_FAILED: "Failed to delete evidence file from S3",
});

export const GOAL_MESSAGES = Object.freeze({
  LIST_FETCHED: "Goals fetched successfully",
  FETCHED: "Goal fetched successfully",
  NOT_FOUND: "Goal not found",
  CREATED: "Goal created successfully",
  CYCLE_NOT_ACTIVE: "Goals can only be changed while the cycle is active",
  TARGET_DATE_AFTER_CYCLE_END: "The target date can't be after the cycle ends",
  TITLE_LENGTH: "Title must be between 3 and 150 characters",
  DESCRIPTION_TOO_LONG: "Description must be at most 1000 characters",
  SUB_GOAL_REQUIRED: "A goal needs at least one sub-goal",
  INVALID_DATE: "Date must be in YYYY-MM-DD format",
  UPDATED: "Goal updated successfully",
  DELETED: "Goal deleted successfully",
  NOTHING_TO_UPDATE: "Send at least one field to update",
  STATUS_BEFORE_DEADLINE:
    "The goal status can only be set after the self-assessment deadline",
});

export const DEPARTMENT_MESSAGES = Object.freeze({
  LIST_FETCHED: "Departments fetched successfully",
  FETCHED: "Department fetched successfully",
  NOT_FOUND: "Department not found",
  CREATED: "Department created successfully",
  UPDATED: "Department updated successfully",
  DELETED: "Department deleted successfully",
  NAME_LENGTH: "Name must be between 2 and 100 characters",
  NAME_TAKEN: "A department with this name already exists",
  HAS_EMPLOYEES: "A department with employees can't be deleted",
  USED_IN_CYCLE: "A department used in a cycle can't be deleted",
});

export const EMPLOYEE_MESSAGES = Object.freeze({
  LIST_FETCHED: "Employees fetched successfully",
  TEAM_FETCHED: "Team fetched successfully",
  FETCHED: "Employee fetched successfully",
  NOT_FOUND: "Employee not found",
  CREATED: "Employee created successfully",
  UPDATED: "Employee updated successfully",
  DEACTIVATED: "Employee deactivated successfully",
  NAME_LENGTH: "Full name must be between 2 and 100 characters",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters",
  EMAIL_TAKEN: "An employee with this email already exists",
  INVALID_MANAGER:
    "The manager must be an active employee with the manager role",
  MANAGER_LOOP:
    "This manager change would create a loop in the reporting chain",
  HR_CANNOT_BE_MANAGED: "HR employees can't be assigned a manager",
  ROLE_HAS_REPORTS: "A manager with active reports can't change role",
  HAS_REPORTS: "A manager with active reports can't be deactivated",
  ALREADY_INACTIVE: "This employee is already deactivated",
  NOTHING_TO_UPDATE: "Send at least one field to update",
});
