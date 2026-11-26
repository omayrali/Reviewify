import { BadgeCheck } from "lucide-react";

import StatusChip from "@/components/common/StatusChip";
import { GOALS_MESSAGES, NOT_MARKED_CHIP, OUTCOME_OPTIONS } from "@/constants";

import OutcomePicker from "./OutcomePicker";

const findOption = (outcome) => {
  return OUTCOME_OPTIONS.find((option) => option.value === outcome);
};

const OutcomeChip = ({ outcome }) => {
  const option = findOption(outcome) ?? NOT_MARKED_CHIP;

  return (
    <StatusChip tone={option.tone} icon={option.icon}>
      {option.label}
    </StatusChip>
  );
};

const SubGoalRow = ({ index, subGoal, canMark, isSaving, onOutcomeChange }) => {
  return (
    <li className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="w-5 shrink-0 text-xs font-semibold text-muted-foreground/60 tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[15px] font-medium text-foreground">{subGoal.title}</span>
        </div>

        <div className="pl-8 lg:pl-0">
          {canMark ? (
            <OutcomePicker
              name={`outcome-${subGoal.id}`}
              title={subGoal.title}
              value={subGoal.employeeOutcome}
              onChange={onOutcomeChange}
              isSaving={isSaving}
            />
          ) : (
            <OutcomeChip outcome={subGoal.employeeOutcome} />
          )}
        </div>
      </div>

      {subGoal.managerOutcome && (
        <div className="ml-8 flex flex-col gap-1.5 rounded-band border border-primary/10 bg-secondary/60 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
              <BadgeCheck className="size-4" strokeWidth={2} aria-hidden="true" />
              {GOALS_MESSAGES.MANAGER_VERIFIED}
            </span>
            <OutcomeChip outcome={subGoal.managerOutcome} />
          </div>
          {subGoal.managerComment && (
            <p className="text-sm leading-relaxed text-foreground/80">“{subGoal.managerComment}”</p>
          )}
        </div>
      )}
    </li>
  );
};

export default SubGoalRow;
