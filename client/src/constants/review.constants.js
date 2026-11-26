export const ASSESSMENT_STATUS = Object.freeze({
  DRAFT: "DRAFT",
  SUBMITTED: "SUBMITTED",
});

export const ASSESSMENT_STATE = Object.freeze({
  IN_PROGRESS: "IN_PROGRESS",
  SUBMITTED: "SUBMITTED",
  CLOSED: "CLOSED",
});

export const ASSESSMENT_STATE_CHIPS = Object.freeze({
  [ASSESSMENT_STATE.IN_PROGRESS]: { label: "In progress", tone: "indigo" },
  [ASSESSMENT_STATE.SUBMITTED]: { label: "Submitted", tone: "green" },
  [ASSESSMENT_STATE.CLOSED]: { label: "Deadline passed", tone: "red" },
});

export const REVIEW_STAGES = Object.freeze(["Goals", "Self-assessment", "Manager review", "Complete"]);

export const REVIEW_STAGE_INDEX = Object.freeze({
  GOALS: 0,
  SELF_ASSESSMENT: 1,
  MANAGER_REVIEW: 2,
  COMPLETE: 3,
});

export const SCORE_VALUES = Object.freeze([1, 2, 3, 4, 5]);

export const RATING_LABELS = Object.freeze({
  1: "Needs improvement",
  2: "Below expectations",
  3: "Meets expectations",
  4: "Exceeds expectations",
  5: "Outstanding",
});

export const ASSESSMENT_TEXT_MAX_LENGTH = 5000;
