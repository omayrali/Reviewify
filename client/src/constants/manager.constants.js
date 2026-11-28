import { REVIEW_STATUS } from "./history.constants.js";

export const MANAGER_REOPEN_PAGE_LIMIT = 20;

export const GOAL_TITLE_MIN_LENGTH = 3;
export const GOAL_TITLE_MAX_LENGTH = 150;
export const GOAL_DESCRIPTION_MAX_LENGTH = 1000;

export const NOT_MARKED_CHIP = Object.freeze({
  label: "Not marked",
  tone: "neutral",
  icon: null,
});

export const MANAGER_MESSAGES = Object.freeze({
  NO_VALUE: "—",
  LATE: "Late",
  CANCEL: "Cancel",
  EMPLOYEE_COLUMN: "Employee",
  DEPARTMENT_COLUMN: "Department",
  STATUS_COLUMN: "Status",
  ACTIONS_COLUMN: "Actions",
  BACK_TO_REVIEWS: "Back to reviews",
  BACK_TO_REVIEW: "Back to review",
  VIEW_ALL: "View all",
  REVIEW_NOT_FOUND_TITLE: "Review not found",
  REVIEW_NOT_FOUND_TEXT: "We couldn't find this review. Go back to your dashboard and open it from your list.",
  ALL_REVIEWED: "All reviews for this cycle are submitted",
  NOTHING_PENDING: "No reviews are waiting for you.",
  GOALS_ACHIEVED: (achieved, total) => `${achieved} of ${total} goals achieved`,
  SUB_GOALS_VERIFIED: (verified, total) => `${verified} of ${total} sub-goals verified`,
  STATUS_LABELS: Object.freeze({
    [REVIEW_STATUS.NOT_STARTED]: "Self-assessment not started",
    [REVIEW_STATUS.SELF_DRAFT]: "Writing self-assessment",
    [REVIEW_STATUS.SELF_SUBMITTED]: "Ready for your review",
    [REVIEW_STATUS.COMPLETED]: "Reviewed",
  }),
});

export const MANAGER_DASHBOARD_MESSAGES = Object.freeze({
  PENDING_COUNT: (count) =>
    count === 1 ? "1 review is waiting for you." : `${count} reviews are waiting for you.`,
  LATE_COUNT: (count) => `${count} late`,
  ON_TRACK: "On track",
  DUE_DATE: (date) => `Manager reviews are due ${date}.`,

  PENDING_TITLE: "Reviews waiting for you",
  MORE_PENDING: (count) => `${count} more waiting`,
  SELF_SUBMITTED_ON: (date) => `Self-assessment submitted ${date}`,
  SELF_NOT_SUBMITTED: "Self-assessment not submitted yet",

  TEAM_TITLE: "Team progress",
  TEAM_EMPTY: "There are no reviews on your team in this cycle yet.",
  TEAM_BAR_LABEL: (completed, total) => `${completed} of ${total} reviews completed`,
});

export const MANAGER_REVIEW_MESSAGES = Object.freeze({
  HEADER_LINE: (department, cycleName, deadline) =>
    [department, cycleName, `Manager review due ${deadline}`].filter(Boolean).join(" · "),

  SELF_TITLE: "Self-assessment",
  SELF_SUBMITTED: "Submitted",
  SELF_DRAFT: "Draft",
  SUBMITTED_ON: (date) => `Submitted on ${date}`,
  NO_SELF_ASSESSMENT: "The employee hasn't started their self-assessment yet.",
  CRITERION: "Criterion",
  EMPLOYEE_SCORE: "Employee score",
  SCORE: "Score",
  NOT_RATED: "Not rated",
  SCORE_TEXT: (score, label) => `${score} – ${label}`,
  ACHIEVEMENTS: "Achievements",
  CHALLENGES: "Challenges",
  NO_ANSWER: "No answer.",
  EVIDENCE: "Evidence",
  NO_EVIDENCE: "No files attached.",

  GOALS_TITLE: "Goals",
  NO_GOALS: "No goals were set for this review.",
  OPEN_GOALS: "Manage goals",

  REVIEW_TITLE: "Your review",
  RATING_LABEL: (name) => `Score for ${name}`,
  CHOOSE_SCORE: "Choose a score",
  OVERALL_RATING: "Overall rating",
  COMMENTS: "Comments (optional)",
  COMMENTS_HINT: "Share feedback the employee will see with their results.",
  NO_COMMENTS: "No comments.",
  CHARACTER_COUNT: (count, max) => `${count.toLocaleString()} / ${max.toLocaleString()}`,
  SUBMIT: "Submit review",
  SUBMITTING: "Submitting...",
  SUBMITTED: "Review submitted",

  LIST_DESCRIPTION: (cycleName, deadline) => `${cycleName} · Manager reviews are due ${deadline}`,
  SEARCH_LABEL: "Search by employee name",
  SEARCH_PLACEHOLDER: "Search by name",
  SELF_COLUMN: "Self-assessment",
  GOALS_COLUMN: "Goals",
  NOT_SUBMITTED: "Not submitted",
  NO_MATCH_TITLE: "No matching employees",
  NO_MATCH_TEXT: "Try a different name.",

  SCORE_REQUIRED: (name) => `Choose a score for ${name}`,
  OVERALL_REQUIRED: "Choose an overall rating",
  COMMENTS_TOO_LONG: (max) => `Keep comments under ${max.toLocaleString()} characters`,
});

export const GOAL_VERIFICATION_MESSAGES = Object.freeze({
  PAGE_TITLE: "Goals",
  DESCRIPTION: (name, verified, total) => `${name}: ${verified} of ${total} sub-goals verified.`,
  NO_GOALS_TITLE: "No goals yet",
  NO_GOALS_TEXT: "Add the first goal for this employee.",

  TARGET_DATE_LINE: (date) => `Target date: ${date}`,
  EMPLOYEE_LOCKED_NOTE: "The employee can no longer change their outcomes for this goal.",
  SUB_GOAL_COLUMN: "Sub-goal",
  EMPLOYEE_MARKED: "Employee marked",
  YOUR_VERIFICATION: "Your verification",
  CHOOSE_OUTCOME: "Choose an outcome",
  OUTCOME_LABEL: (title) => `Your verification for ${title}`,
  COMMENT_FOR: (title) => `Comment for ${title}`,
  COMMENT_PLACEHOLDER: "Comment (optional)",
  SAVE: "Save verification",
  SAVING: "Saving...",
  SAVED: "Sub-goal verified",

  NEW_GOAL: "New goal",
  EDIT: "Edit",
  DELETE: "Delete",
  RENAME: "Rename",
  ADD_SUB_GOAL: "Add sub-goal",
  REMOVE: "Remove",
  SAVE_GOAL: "Save",
  DELETING: "Deleting...",
  NEW_GOAL_DESCRIPTION: "Set a goal with a target date and at least one sub-goal.",
  EDIT_GOAL_TITLE: "Edit goal",
  EDIT_GOAL_DESCRIPTION: "Change the goal's title, description or target date.",
  TITLE_LABEL: "Title",
  DESCRIPTION_LABEL: "Description (optional)",
  TARGET_DATE_LABEL: "Target date",
  SUB_GOAL_LABEL: (number) => `Sub-goal ${number}`,
  RENAME_SUB_GOAL_TITLE: "Rename sub-goal",
  SUB_GOAL_TITLE_LABEL: "Sub-goal title",
  DELETE_GOAL_TITLE: "Delete goal?",
  DELETE_GOAL_TEXT: (title) => `"${title}" and all its sub-goals will be removed.`,
  DELETE_SUB_GOAL_TITLE: "Delete sub-goal?",
  DELETE_SUB_GOAL_TEXT: (title) => `"${title}" will be removed from this goal.`,
  GOAL_CREATED: "Goal created",
  GOAL_UPDATED: "Goal updated",
  GOAL_DELETED: "Goal deleted",
  SUB_GOAL_ADDED: "Sub-goal added",
  SUB_GOAL_UPDATED: "Sub-goal renamed",
  SUB_GOAL_DELETED: "Sub-goal deleted",

  TITLE_REQUIRED: "Enter a title",
  TITLE_LENGTH: (min, max) => `Use between ${min} and ${max} characters`,
  DESCRIPTION_TOO_LONG: (max) => `Keep the description under ${max.toLocaleString()} characters`,
  TARGET_DATE_REQUIRED: "Choose a target date",
  SUB_GOAL_REQUIRED: "Add at least one sub-goal",
});

export const MANAGER_REOPEN_MESSAGES = Object.freeze({
  DESCRIPTION: "Approve or reject your team's requests to reopen their self-assessment.",
  STATUS_FILTER: "Filter by status",
  STATUS_ALL: "All",

  REASON_COLUMN: "Reason",
  REQUESTED_COLUMN: "Requested",
  NEW_DEADLINE: "New deadline",
  DECIDED_COLUMN: "Decided",

  APPROVE: "Approve",
  REJECT: "Reject",

  APPROVE_TITLE: "Approve request",
  APPROVE_DESCRIPTION: (name) => `Choose until when ${name} can edit their self-assessment again.`,
  NEW_DEADLINE_REQUIRED: "Choose a new deadline",
  APPROVING: "Approving...",
  APPROVED: "Request approved",

  REJECT_TITLE: "Reject request?",
  REJECT_TEXT: (name) => `${name}'s self-assessment will stay locked.`,
  REJECTING: "Rejecting...",
  REJECTED: "Request rejected",

  EMPTY_TITLE: "No reopen requests",
  EMPTY_TEXT: "Requests from your team will show up here.",

  PAGE_OF: (page, totalPages) => `Page ${page} of ${totalPages}`,
  PREVIOUS: "Previous",
  NEXT: "Next",
});

export const TEAM_MESSAGES = Object.freeze({
  TITLE: "Team history",
  DESCRIPTION: "Everyone who reports to you. Choose someone to see their reviews, then open any review.",
  NAME_COLUMN: "Name",
  EMAIL_COLUMN: "Email",
  ROLE_COLUMN: "Role",
  EMPTY_TITLE: "No one reports to you yet",
  EMPTY_TEXT: "Team members will show up here once HR assigns them to you.",
  HISTORY_TITLE: (name) => `Review history · ${name}`,
  HISTORY_EMPTY: "No reviews yet.",
});
