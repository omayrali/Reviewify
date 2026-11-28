export const MANAGER_DASHBOARD_MESSAGES = Object.freeze({
  PENDING_COUNT: (count) =>
    count === 1 ? "1 review is waiting for you." : `${count} reviews are waiting for you.`,
  NOTHING_PENDING: "No reviews are waiting for you.",
  LATE_COUNT: (count) => `${count} late`,
  ON_TRACK: "On track",
  DUE_DATE: (date) => `Manager reviews are due ${date}.`,

  PENDING_TITLE: "Reviews waiting for you",
  PENDING_EMPTY: "You have reviewed everyone on your team for this cycle.",
  MORE_PENDING: (count) => `${count} more waiting`,
  LATE_BADGE: "Late",
  GOALS_ACHIEVED: (achieved, total) => `${achieved} of ${total} goals achieved`,
  SELF_SUBMITTED_ON: (date) => `Self-assessment submitted ${date}`,
  SELF_NOT_SUBMITTED: "Self-assessment not submitted yet",
  STATUS_LABELS: Object.freeze({
    NOT_STARTED: "Self-assessment not started",
    SELF_DRAFT: "Writing self-assessment",
    SELF_SUBMITTED: "Ready for your review",
    COMPLETED: "Reviewed",
  }),

  TEAM_TITLE: "Team progress",
  TEAM_EMPTY: "There are no reviews on your team in this cycle yet.",
  TEAM_BAR_LABEL: (completed, total) => `${completed} of ${total} reviews completed`,
  TEAM_LABELS: Object.freeze({
    completed: "Reviewed",
    selfSubmitted: "Ready for your review",
    selfDraft: "Writing self-assessment",
    notStarted: "Not started",
  }),
});