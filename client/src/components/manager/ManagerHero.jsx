import { CircleCheck, TriangleAlert } from "lucide-react";

import { DASHBOARD_MESSAGES, MANAGER_DASHBOARD_MESSAGES, MANAGER_MESSAGES } from "@/constants";
import { cn } from "@/lib/utils";
import { formatShortDate } from "@/utils/date.util";

const ReviewStatePill = ({ lateCount }) => {
  const hasLate = lateCount > 0;
  const Icon = hasLate ? TriangleAlert : CircleCheck;

  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold ring-1",
        hasLate ? "bg-red-500/15 text-red-300 ring-red-400/30" : "bg-cycle-4/15 text-cycle-4 ring-cycle-4/30",
      )}
    >
      <Icon className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
      {hasLate ? MANAGER_DASHBOARD_MESSAGES.LATE_COUNT(lateCount) : MANAGER_DASHBOARD_MESSAGES.ON_TRACK}
    </span>
  );
};

const ManagerHero = ({ greeting, cycle, managerReviewDeadline, pendingCount, lateCount }) => {
  const summary =
    pendingCount === 0
      ? MANAGER_MESSAGES.NOTHING_PENDING
      : MANAGER_DASHBOARD_MESSAGES.PENDING_COUNT(pendingCount);

  return (
    <section className="bg-dot-grid relative overflow-hidden rounded-card bg-nav px-6 py-7 sm:px-8 sm:py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-20 size-80 rounded-full bg-primary/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-cycle-4/10 blur-3xl"
      />

      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-band font-semibold text-cycle-label uppercase">
            {DASHBOARD_MESSAGES.CYCLE_LINE(cycle.name, formatShortDate(cycle.startDate), formatShortDate(cycle.endDate))}
          </p>
          <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-tight text-white sm:text-[34px]">
            {greeting}
          </h1>
        </div>
        <ReviewStatePill lateCount={lateCount} />
      </div>

      <div className="relative mt-8 flex flex-col gap-1">
        <p className="text-base font-medium text-white">{summary}</p>
        <p className="text-sm text-white/60">
          {MANAGER_DASHBOARD_MESSAGES.DUE_DATE(formatShortDate(managerReviewDeadline))}
        </p>
      </div>
    </section>
  );
};

export default ManagerHero;