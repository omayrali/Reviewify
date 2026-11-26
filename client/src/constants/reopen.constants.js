import { Check, Hourglass, X } from "lucide-react";

export const REOPEN_STATUS = Object.freeze({
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
});

export const REOPEN_STATUS_CHIPS = Object.freeze({
  [REOPEN_STATUS.PENDING]: { label: "Pending", tone: "orange", icon: Hourglass },
  [REOPEN_STATUS.APPROVED]: { label: "Approved", tone: "green", icon: Check },
  [REOPEN_STATUS.REJECTED]: { label: "Rejected", tone: "red", icon: X },
});

export const REOPEN_REASON_MIN_LENGTH = 10;
export const REOPEN_REASON_MAX_LENGTH = 1000;
export const REOPEN_REQUESTS_PAGE_LIMIT = 50;
