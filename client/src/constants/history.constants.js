import { CircleCheck, CircleDashed, Clock, PencilLine } from "lucide-react";

export const REVIEW_STATUS = Object.freeze({
  NOT_STARTED: "NOT_STARTED",
  SELF_DRAFT: "SELF_DRAFT",
  SELF_SUBMITTED: "SELF_SUBMITTED",
  COMPLETED: "COMPLETED",
});

export const REVIEW_STATUS_CHIPS = Object.freeze({
  [REVIEW_STATUS.NOT_STARTED]: { label: "Not started", tone: "neutral", icon: CircleDashed },
  [REVIEW_STATUS.SELF_DRAFT]: { label: "Self-assessment in draft", tone: "neutral", icon: PencilLine },
  [REVIEW_STATUS.SELF_SUBMITTED]: { label: "Waiting for manager review", tone: "indigo", icon: Clock },
  [REVIEW_STATUS.COMPLETED]: { label: "Completed", tone: "green", icon: CircleCheck },
});
