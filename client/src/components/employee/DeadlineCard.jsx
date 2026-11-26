import { Check } from "lucide-react";

import SectionCard from "@/components/common/SectionCard";
import { ASSESSMENT_STATE, DASHBOARD_MESSAGES } from "@/constants";
import { formatShortDate, getDaysUntil, getElapsedShare } from "@/utils/date.util";

import DeadlineRing from "./DeadlineRing";

const getSubmittedView = (submittedAt) => ({
  ring: {
    remainingShare: 1,
    tone: "green",
    value: <Check className="size-9 text-success" strokeWidth={2.5} aria-hidden="true" />,
    caption: "",
  },
  title: DASHBOARD_MESSAGES.SUBMITTED_ON(formatShortDate(submittedAt)),
  hint: DASHBOARD_MESSAGES.HINT_SUBMITTED,
});

const getClosedView = (deadline) => ({
  ring: { remainingShare: 0, tone: "red", value: 0, caption: DASHBOARD_MESSAGES.DEADLINE_PASSED },
  title: DASHBOARD_MESSAGES.CLOSED_ON(formatShortDate(deadline)),
  hint: DASHBOARD_MESSAGES.HINT_CLOSED,
});

const getInProgressView = (deadline, cycleStart) => {
  const daysLeft = getDaysUntil(deadline);
  const caption = daysLeft === 0 ? DASHBOARD_MESSAGES.DUE_TODAY : DASHBOARD_MESSAGES.DAYS_LEFT(daysLeft);

  return {
    ring: { remainingShare: 1 - getElapsedShare(cycleStart, deadline), tone: "indigo", value: daysLeft, caption },
    title: DASHBOARD_MESSAGES.DUE_ON(formatShortDate(deadline)),
    hint: DASHBOARD_MESSAGES.HINT_IN_PROGRESS,
  };
};

const getDeadlineView = ({ state, deadline, cycleStart, submittedAt }) => {
  if (state === ASSESSMENT_STATE.SUBMITTED) {
    return getSubmittedView(submittedAt);
  }

  if (state === ASSESSMENT_STATE.CLOSED) {
    return getClosedView(deadline);
  }

  return getInProgressView(deadline, cycleStart);
};

const DeadlineCard = ({ state, deadline, cycleStart, submittedAt }) => {
  const { ring, title, hint } = getDeadlineView({ state, deadline, cycleStart, submittedAt });

  return (
    <SectionCard title={DASHBOARD_MESSAGES.DEADLINE_TITLE}>
      <div className="flex items-center gap-6">
        <DeadlineRing {...ring} />
        <div>
          <p className="text-lg leading-snug font-semibold">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
        </div>
      </div>
    </SectionCard>
  );
};

export default DeadlineCard;
