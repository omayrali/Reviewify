import { ArrowRight, CalendarX2, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";

import { ASSESSMENT_STATE, DASHBOARD_MESSAGES, ROUTES, SELF_ASSESSMENT_MESSAGES } from "@/constants";
import { cn } from "@/lib/utils";
import { formatShortDate } from "@/utils/date.util";

const AssessmentLockedBanner = ({ state, submittedAt, deadline }) => {
  const isSubmitted = state === ASSESSMENT_STATE.SUBMITTED;
  const Icon = isSubmitted ? LockKeyhole : CalendarX2;

  return (
    <div
      role="status"
      className={cn(
        "flex flex-col gap-4 rounded-card border p-5 sm:flex-row sm:items-center",
        isSubmitted ? "border-success/20 bg-chip-green/60" : "border-destructive/15 bg-chip-red/60",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-band text-white",
          isSubmitted ? "bg-success" : "bg-destructive",
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>

      <div className="flex-1">
        <p className="font-semibold text-foreground">
          {isSubmitted ? SELF_ASSESSMENT_MESSAGES.LOCKED_SUBMITTED_TITLE : SELF_ASSESSMENT_MESSAGES.LOCKED_DEADLINE_TITLE}
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {isSubmitted
            ? SELF_ASSESSMENT_MESSAGES.LOCKED_SUBMITTED_TEXT(formatShortDate(submittedAt))
            : SELF_ASSESSMENT_MESSAGES.LOCKED_DEADLINE_TEXT(formatShortDate(deadline))}
        </p>
      </div>

      <Link
        to={ROUTES.EMPLOYEE_REOPEN_REQUESTS}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        {DASHBOARD_MESSAGES.REQUEST_REOPEN}
        <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
      </Link>
    </div>
  );
};

export default AssessmentLockedBanner;
