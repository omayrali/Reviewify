export const MANAGER_REOPEN_PAGE_LIMIT = 20;

export const MANAGER_REOPEN_MESSAGES = Object.freeze({
  DESCRIPTION: "Approve or reject your team's requests to reopen their self-assessment.",
  STATUS_FILTER: "Filter by status",
  STATUS_PENDING: "Pending",
  STATUS_APPROVED: "Approved",
  STATUS_REJECTED: "Rejected",
  STATUS_ALL: "All",

  EMPLOYEE_COLUMN: "Employee",
  REASON_COLUMN: "Reason",
  REQUESTED_COLUMN: "Requested",
  STATUS_COLUMN: "Status",
  NEW_DEADLINE_COLUMN: "New deadline",
  DECIDED_COLUMN: "Decided",
  ACTIONS_COLUMN: "Actions",
  NO_VALUE: "—",

  APPROVE: "Approve",
  REJECT: "Reject",
  CANCEL: "Cancel",

  APPROVE_TITLE: "Approve request",
  APPROVE_DESCRIPTION: (name) => `Choose until when ${name} can edit their self-assessment again.`,
  NEW_DEADLINE_LABEL: "New deadline",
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
