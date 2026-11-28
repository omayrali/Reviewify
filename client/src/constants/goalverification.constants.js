export const GOAL_VERIFICATION_MESSAGES = Object.freeze({
  TITLE: "Goal verification",
  DESCRIPTION: (name, verified, total) => `${name}: ${verified} of ${total} sub-goals verified.`,
  EMPTY_TITLE: "No goals to verify",
  EMPTY_TEXT: "This employee has not added any goals for this cycle.",
  REVIEW_NOT_FOUND_TITLE: "Review not found",
  REVIEW_NOT_FOUND_TEXT: "We couldn't find this review. Go back to your dashboard and open it from your list.",

  PROGRESS: (verified, total) => `${verified} of ${total} sub-goals verified`,
  EMPLOYEE_LOCKED_NOTE: "The employee can no longer change their outcomes for this goal.",
  EMPLOYEE_MARKED: "Employee marked",
  YOUR_VERIFICATION: "Your verification",
  COMMENT_LABEL: "Comment (optional)",
  SAVE: "Save verification",
  SAVING: "Saving...",
  SAVED: "Sub-goal verified",
});