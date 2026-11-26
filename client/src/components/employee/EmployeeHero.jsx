import { LockKeyhole, PencilLine } from "lucide-react";

import { ASSESSMENT_STATE, DASHBOARD_MESSAGES } from "@/constants";
import { cn } from "@/lib/utils";
import { formatShortDate } from "@/utils/date.util";

import ReviewStageTracker from "./ReviewStageTracker";

const EditStatePill = ({ isLocked }) => {
  const Icon = isLocked ? LockKeyhole : PencilLine;

  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold ring-1",
        isLocked ? "bg-white/[0.08] text-white ring-white/15" : "bg-cycle-4/15 text-cycle-4 ring-cycle-4/30",
      )}
    >
      <Icon className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
      {isLocked ? DASHBOARD_MESSAGES.LOCKED : DASHBOARD_MESSAGES.OPEN_FOR_EDITING}
    </span>
  );
};

const EmployeeHero = ({ greeting, cycle, state, stageIndex }) => {
  const isLocked = state !== ASSESSMENT_STATE.IN_PROGRESS;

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
            {cycle.name} · {DASHBOARD_MESSAGES.CYCLE_DATES(formatShortDate(cycle.startDate), formatShortDate(cycle.endDate))}
          </p>
          <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-tight text-white sm:text-[34px]">
            {greeting}
          </h1>
        </div>
        <EditStatePill isLocked={isLocked} />
      </div>

      <div className="relative mt-8">
        <p className="sr-only">{DASHBOARD_MESSAGES.STAGE_LABEL}</p>
        <ReviewStageTracker currentIndex={stageIndex} onDark />
      </div>
    </section>
  );
};

export default EmployeeHero;
