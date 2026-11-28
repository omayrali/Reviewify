import { Check, Flag, TriangleAlert, X } from "lucide-react";

export const GOAL_STATUS = Object.freeze({
  IN_PROGRESS: "IN_PROGRESS",
  ACHIEVED: "ACHIEVED",
  PARTIALLY_ACHIEVED: "PARTIALLY_ACHIEVED",
  NOT_ACHIEVED: "NOT_ACHIEVED",
});

export const OUTCOME = Object.freeze({
  ACHIEVED: "ACHIEVED",
  PARTIALLY_ACHIEVED: "PARTIALLY_ACHIEVED",
  NOT_ACHIEVED: "NOT_ACHIEVED",
});

export const GOAL_STATUS_CHIPS = Object.freeze({
  [GOAL_STATUS.IN_PROGRESS]: { label: "In progress", tone: "neutral", icon: Flag },
  [GOAL_STATUS.ACHIEVED]: { label: "Achieved", tone: "green", icon: Check },
  [GOAL_STATUS.PARTIALLY_ACHIEVED]: { label: "Partially achieved", tone: "orange", icon: TriangleAlert },
  [GOAL_STATUS.NOT_ACHIEVED]: { label: "Not achieved", tone: "red", icon: X },
});

export const OUTCOME_OPTIONS = Object.freeze([
  { value: OUTCOME.ACHIEVED, label: "Achieved", tone: "green", icon: Check },
  { value: OUTCOME.PARTIALLY_ACHIEVED, label: "Partially", tone: "orange", icon: TriangleAlert },
  { value: OUTCOME.NOT_ACHIEVED, label: "Not achieved", tone: "red", icon: X },
]);

export const NOT_MARKED_CHIP = Object.freeze({
  label: "Not marked",
  tone: "neutral",
  icon: null,
});

export const GOAL_VERIFICATION_MESSAGES = Object.freeze({
  EMPLOYEE_MARKED: "Employee marked",
  YOUR_VERIFICATION: "Your verification",
  COMMENT_LABEL: "Manager comment",
  SAVE: "Save verification",
  SAVING: "Saving...",
});

export const GOALS_PAGE_LIMIT = 100;
