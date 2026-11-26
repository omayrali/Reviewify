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
  NO_ACTIVE_REVIEW: "You don't have a review in the active cycle",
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

export const CLOUDWATCH_MESSAGES = Object.freeze({
  SEND_FAILED: "Failed to send log to CloudWatch",
});

export const ACTIVITY_MESSAGES = Object.freeze({
  SAVE_FAILED: "Failed to save activity log",
  SELF_ASSESSMENT_DRAFT_SAVED: "Self-assessment draft saved",
  SELF_ASSESSMENT_SUBMITTED: "Self-assessment submitted",
  EVIDENCE_UPLOADED: "Evidence uploaded",
  EVIDENCE_DELETED: "Evidence deleted",
  REOPEN_REQUESTED: "Reopen requested",
  REOPEN_APPROVED: "Reopen request approved",
  REOPEN_REJECTED: "Reopen request rejected",
  GOAL_CREATED: "Goal created",
  GOAL_UPDATED: "Goal updated",
  GOAL_DELETED: "Goal deleted",
  SUB_GOAL_ADDED: "Sub-goal added",
  SUB_GOAL_UPDATED: "Sub-goal updated",
  SUB_GOAL_DELETED: "Sub-goal deleted",
  SUB_GOAL_EMPLOYEE_OUTCOME_SET: "Employee marked a sub-goal outcome",
  SUB_GOAL_MANAGER_OUTCOME_SET: "Manager verified a sub-goal",
  DEPARTMENT_CREATED: "Department created",
  DEPARTMENT_UPDATED: "Department updated",
  DEPARTMENT_DELETED: "Department deleted",
  EMPLOYEE_CREATED: "Employee created",
  EMPLOYEE_UPDATED: "Employee updated",
  EMPLOYEE_DEACTIVATED: "Employee deactivated",
  EMPLOYEE_REACTIVATED: "Employee reactivated",
  CRITERION_CREATED: "Criterion created",
  CRITERION_UPDATED: "Criterion updated",
  CRITERION_DELETED: "Criterion deleted",
  CYCLE_CREATED: "Cycle created",
  CYCLE_UPDATED: "Cycle updated",
  CYCLE_DELETED: "Cycle deleted",
  CYCLE_DEADLINES_EXTENDED: "Cycle deadlines extended",
  CYCLE_ACTIVATED: "Cycle activated",
  CYCLE_CLOSED: "Cycle closed",
  REVIEW_CREATED: "Review created",
  REVIEW_REASSIGNED: "Review reassigned to a new manager",
  MANAGER_REVIEW_SUBMITTED: "Manager review submitted",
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
  TARGET_DATE_AFTER_MANAGER_REVIEW:
    "The target date can't be after the manager review deadline",
  TITLE_LENGTH: "Title must be between 3 and 150 characters",
  DESCRIPTION_TOO_LONG: "Description must be at most 1000 characters",
  SUB_GOAL_REQUIRED: "A goal needs at least one sub-goal",
  INVALID_DATE: "Date must be in YYYY-MM-DD format",
  UPDATED: "Goal updated successfully",
  DELETED: "Goal deleted successfully",
  NOTHING_TO_UPDATE: "Send at least one field to update",
  STATUS_BEFORE_TARGET_DATE:
    "The goal status can only be set after the goal's target date",
  SUB_GOAL_NOT_FOUND: "Sub-goal not found",
  SUB_GOAL_ADDED: "Sub-goal added successfully",
  SUB_GOAL_UPDATED: "Sub-goal updated successfully",
  SUB_GOAL_DELETED: "Sub-goal deleted successfully",
  LAST_SUB_GOAL: "A goal must keep at least one sub-goal",
  EMPLOYEE_OUTCOME_SAVED: "Sub-goal outcome saved",
  MANAGER_OUTCOME_SAVED: "Sub-goal verified",
  EMPLOYEE_OUTCOME_LOCKED:
    "Sub-goal outcomes can't be changed after the goal's target date",
  COMMENT_TOO_LONG: "Comment must be at most 1000 characters",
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

export const CRITERION_MESSAGES = Object.freeze({
  LIST_FETCHED: "Criteria fetched successfully",
  NOT_FOUND: "Criterion not found",
  CREATED: "Criterion created successfully",
  UPDATED: "Criterion updated successfully",
  DELETED: "Criterion deleted successfully",
  NAME_LENGTH: "Name must be between 2 and 100 characters",
  NAME_TAKEN: "A criterion with this name already exists",
  SAME_NAME: "Criterion already has this name",
  USED_IN_STARTED_CYCLE:
    "A criterion used in an active or closed cycle can't be renamed",
  USED_IN_CYCLE: "A criterion used in a cycle can't be deleted",
});

export const CYCLE_MESSAGES = Object.freeze({
  LIST_FETCHED: "Cycles fetched successfully",
  FETCHED: "Cycle fetched successfully",
  NOT_FOUND: "Cycle not found",
  NO_ACTIVE_CYCLE: "There is no active cycle",
  CREATED: "Cycle created successfully",
  UPDATED: "Cycle updated successfully",
  DELETED: "Cycle deleted successfully",
  DEADLINES_EXTENDED: "Cycle deadlines extended successfully",
  NAME_LENGTH: "Name must be between 2 and 100 characters",
  NAME_TAKEN: "A cycle with this name already exists",
  INVALID_DATE: "Date must be in YYYY-MM-DD format",
  START_NOT_BEFORE_SELF_DEADLINE:
    "The start date must be before the self-assessment deadline",
  SELF_DEADLINE_AFTER_MANAGER_DEADLINE:
    "The self-assessment deadline can't be after the manager review deadline",
  MANAGER_DEADLINE_AFTER_END:
    "The manager review deadline can't be after the end date",
  END_NOT_IN_FUTURE: "The end date must be after today",
  DUPLICATE_DEPARTMENTS: "Each department can only be added once",
  DUPLICATE_CRITERIA: "Each criterion can only be added once",
  DEPARTMENTS_NOT_FOUND: "Some departments don't exist",
  CRITERIA_NOT_FOUND: "Some criteria don't exist",
  NOT_DRAFT: "Only a draft cycle can be changed or deleted",
  NOT_ACTIVE: "Only an active cycle's deadlines can be extended",
  ENDED: "The cycle's end date has already passed",
  SELF_DEADLINE_NOT_EXTENDED:
    "The new self-assessment deadline must be after the current one",
  MANAGER_DEADLINE_NOT_EXTENDED:
    "The new manager review deadline must be after the current one",
  END_NOT_EXTENDED: "The new end date must be after the current one",
  NEW_DATE_IN_PAST: "The new date must be today or later",
  NOTHING_TO_UPDATE: "Send at least one field to update",
  ACTIVATED: "Cycle activated successfully",
  ANOTHER_CYCLE_ACTIVE: "Another cycle is already active",
  NO_DEPARTMENTS_OR_CRITERIA:
    "The cycle needs at least one department and one criterion",
  NOT_STARTED_YET: "The cycle can't start before its start date",
  SELF_DEADLINE_PASSED:
    "The self-assessment deadline has already passed. Edit the cycle's dates before activating it",
  EMPLOYEES_WITHOUT_MANAGER:
    "Some employees don't have an active manager. Assign them one first",
  NO_REVIEWS_TO_CREATE: "There are no employees to review in this cycle",
  CLOSED: "Cycle closed successfully",
  CLOSE_NOT_ACTIVE: "Only an active cycle can be closed",
  CLOSE_BEFORE_MANAGER_DEADLINE:
    "The cycle can't be closed before the manager review deadline while reviews are unfinished",
  REOPEN_REJECTION_FAILED:
    "Failed to reject pending reopen requests for the closed cycle",
});

export const EMPLOYEE_MESSAGES = Object.freeze({
  LIST_FETCHED: "Employees fetched successfully",
  TEAM_FETCHED: "Team fetched successfully",
  FETCHED: "Employee fetched successfully",
  NOT_FOUND: "Employee not found",
  CREATED: "Employee created successfully",
  UPDATED: "Employee updated successfully",
  DEACTIVATED: "Employee deactivated successfully",
  REACTIVATED: "Employee reactivated successfully",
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
  ALREADY_ACTIVE: "This employee is already active",
  NOTHING_TO_UPDATE: "Send at least one field to update",
});

export const REOPEN_MESSAGES = Object.freeze({
  CREATED: "Reopen request sent",
  LIST_FETCHED: "Reopen requests fetched successfully",
  DECIDED: "Reopen request decision saved",
  NOT_FOUND: "Reopen request not found",
  NOT_PENDING: "This reopen request has already been decided",
  NEW_DEADLINE_REQUIRED: "A new deadline is required to approve the request",
  NEW_DEADLINE_NOT_IN_FUTURE: "The new deadline must be after today",
  NEW_DEADLINE_AFTER_MANAGER_DEADLINE:
    "The new deadline can't be after the manager review deadline",
  INVALID_DATE: "Date must be in YYYY-MM-DD format",
  REASON_LENGTH: "Reason must be between 10 and 1000 characters",
  CYCLE_NOT_ACTIVE:
    "Reopen requests are only possible while the cycle is active",
  NOT_LOCKED:
    "You can only ask to reopen a self-assessment that is submitted or past its deadline",
  ALREADY_PENDING: "There is already a pending reopen request for this review",
  MANAGER_DEADLINE_PASSED:
    "Reopen requests are closed because the manager review deadline has passed",
});

export const REVIEW_MESSAGES = Object.freeze({
  JOINED_AFTER_DEADLINE: "Joined the cycle after the self-assessment deadline",
});

export const MANAGER_REVIEW_MESSAGES = Object.freeze({
  PENDING_FETCHED: "Pending reviews fetched successfully",
  DETAILS_FETCHED: "Review details fetched successfully",
  SUBMITTED: "Manager review submitted successfully",
  CYCLE_NOT_ACTIVE: "Manager reviews can only be submitted while the cycle is active",
  SELF_ASSESSMENT_OPEN:
    "You can only review after the self-assessment is submitted or its deadline has passed",
  ALREADY_SUBMITTED: "This review already has a manager review",
});

export const REPORT_MESSAGES = Object.freeze({
  COMPLETION_FETCHED: "Completion report fetched successfully",
  LATE_FETCHED: "Late report fetched successfully",
  HISTORY_FETCHED: "Employee history fetched successfully",
});
