import { CalendarClock, LockKeyhole } from "lucide-react";

import GoalStatusChip from "@/components/common/GoalStatusChip";
import { GOAL_VERIFICATION_MESSAGES } from "@/constants";
import { cn } from "@/lib/utils";

import { formatShortDate, getDaysUntil } from "@/utils/date.util";
import { isTargetDatePassed } from "@/utils/goal.util";

import SubGoalVerification from "./SubGoalVerification";

const getVerificationProgress = (goal) => {
  const total = goal.subGoals.length;
  const verified = goal.subGoals.filter((subGoal) => subGoal.managerOutcome).length;
  const share = total === 0 ? 0 : verified / total;

  return { verified, total, share };
};

const TargetChip = ({ targetDate, isLocked }) => {
  const date = formatShortDate(targetDate);
  const Icon = isLocked ? LockKeyhole : CalendarClock;
  const label = isLocked ? GOAL_VERIFICATION_MESSAGES.TARGET_LOCKED(date) : GOAL_VERIFICATION_MESSAGES.TARGET_IN(date, getDaysUntil(targetDate));

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[13px]",
        isLocked ? "font-medium text-foreground" : "text-muted-foreground",
      )}
    >
      <Icon className="size-3.5" strokeWidth={2} aria-hidden="true" />
      {label}
    </span>
  );
};

const GoalVerificationCard = ({ goal, savingSubGoalId, onVerify }) => {
  const isLocked = isTargetDatePassed(goal.targetDate);
  const { verified, total, share } = getVerificationProgress(goal);

  return (
    <article className={cn("rounded-card border border-border/80 bg-card", isLocked && "bg-hatch")}>
      <header className="flex flex-col gap-4 p-6 pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg leading-snug font-semibold text-foreground">{goal.title}</h2>
            {goal.description && <p className="mt-1 text-sm text-muted-foreground">{goal.description}</p>}
          </div>
          <GoalStatusChip status={goal.status} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <TargetChip targetDate={goal.targetDate} isLocked={isLocked} />
          <div className="flex min-w-48 flex-1 items-center gap-3 sm:max-w-72">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={verified}
              aria-label={GOAL_VERIFICATION_MESSAGES.PROGRESS(verified, total)}
              className="h-2 flex-1 overflow-hidden rounded-full bg-track"
            >
              <div
                className="h-full rounded-full bg-success transition-[width] duration-500 ease-out"
                style={{ width: `${share * 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-muted-foreground tabular-nums">
              {GOAL_VERIFICATION_MESSAGES.OUT_OF(verified, total)}
            </span>
          </div>
        </div>
      </header>

      <div className="border-t border-border/70 px-6 py-5">
        <h3 className="mb-4 text-band font-semibold text-muted-foreground uppercase">{GOAL_VERIFICATION_MESSAGES.SUB_GOALS}</h3>
        <ol className="divide-y divide-border/60">
          {goal.subGoals.map((subGoal, index) => (
            <SubGoalVerification
              key={subGoal.id}
              index={index}
              goalId={goal.id}
              subGoal={subGoal}
              isSaving={savingSubGoalId === subGoal.id}
              onVerify={onVerify}
            />
          ))}
        </ol>

        {isLocked && (
          <p className="mt-5 flex items-center gap-2 border-t border-dashed border-border pt-4 text-sm text-muted-foreground">
            <LockKeyhole className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            {GOAL_VERIFICATION_MESSAGES.EMPLOYEE_LOCKED_NOTE}
          </p>
        )}
      </div>
    </article>
  );
};

export default GoalVerificationCard;