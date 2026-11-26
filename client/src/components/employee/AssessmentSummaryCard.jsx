import { ArrowRight, Eye, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";

import SectionCard from "@/components/common/SectionCard";
import StatusChip from "@/components/common/StatusChip";
import { Button } from "@/components/ui/button";
import { ASSESSMENT_STATE, ASSESSMENT_STATE_CHIPS, DASHBOARD_MESSAGES, ROUTES } from "@/constants";
import { formatShortDate } from "@/utils/date.util";
import { getAssessmentProgress } from "@/utils/review.util";

const getActionLabel = (state, done) => {
  if (state !== ASSESSMENT_STATE.IN_PROGRESS) {
    return DASHBOARD_MESSAGES.VIEW;
  }

  return done === 0 ? DASHBOARD_MESSAGES.START : DASHBOARD_MESSAGES.CONTINUE;
};

const getReadOnlyNote = (selfAssessment, state) => {
  if (state === ASSESSMENT_STATE.SUBMITTED) {
    return DASHBOARD_MESSAGES.READ_ONLY_SUBMITTED(formatShortDate(selfAssessment.submittedAt));
  }

  return DASHBOARD_MESSAGES.READ_ONLY_CLOSED(formatShortDate(selfAssessment.effectiveDeadline));
};

const AssessmentSummaryCard = ({ selfAssessment, state }) => {
  const { done, total, share } = getAssessmentProgress(selfAssessment);
  const chip = ASSESSMENT_STATE_CHIPS[state];
  const isInProgress = state === ASSESSMENT_STATE.IN_PROGRESS;
  const ActionIcon = isInProgress ? ArrowRight : Eye;

  return (
    <SectionCard
      title={DASHBOARD_MESSAGES.ASSESSMENT_TITLE}
      action={
        <StatusChip tone={chip.tone} icon={isInProgress ? undefined : LockKeyhole}>
          {chip.label}
        </StatusChip>
      }
    >
      <div className="flex items-end justify-between gap-4">
        <p className="text-[40px] leading-none font-semibold tracking-tight tabular-nums">
          {Math.round(share * 100)}
          <span className="ml-0.5 text-xl text-muted-foreground">%</span>
        </p>
        <p className="pb-1 text-sm text-muted-foreground">{DASHBOARD_MESSAGES.PROGRESS(done, total)}</p>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={DASHBOARD_MESSAGES.PROGRESS(done, total)}
        className="mt-4 h-2 overflow-hidden rounded-full bg-track"
      >
        <div
          className="h-full rounded-full bg-success transition-[width] duration-700 ease-out"
          style={{ width: `${share * 100}%` }}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button
          asChild
          size="lg"
          variant={isInProgress ? "default" : "outline"}
          className="group h-11 rounded-band"
        >
          <Link to={ROUTES.EMPLOYEE_SELF_ASSESSMENT}>
            {getActionLabel(state, done)}
            <ActionIcon
              className="size-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </Link>
        </Button>

        {!isInProgress && (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <LockKeyhole className="size-3.5" strokeWidth={2} aria-hidden="true" />
            {getReadOnlyNote(selfAssessment, state)}
          </p>
        )}
      </div>
    </SectionCard>
  );
};

export default AssessmentSummaryCard;
