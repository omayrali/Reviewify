export const CYCLE_STATUS = Object.freeze({
  DRAFT: "DRAFT",
  ACTIVE: "ACTIVE",
  CLOSED: "CLOSED",
});

export const ASSESSMENT_STATUS = Object.freeze({
  DRAFT: "DRAFT",
  SUBMITTED: "SUBMITTED",
});

export const REOPEN_STATUS = Object.freeze({
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
});

export const SCORE_MIN = 1;
export const SCORE_MAX = 5;
export const ASSESSMENT_TEXT_MAX_LENGTH = 5000;
