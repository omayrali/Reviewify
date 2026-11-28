
import { BadgeCheck } from "lucide-react";
import { useState } from "react";

import StatusChip from "@/components/common/StatusChip";
import {
 GOAL_VERIFICATION_MESSAGES,
  NOT_MARKED_CHIP,
  OUTCOME_OPTIONS,
} from "@/constants";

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

const SubGoalVerification = ({ index, goalId, subGoal, isSaving, onVerify }) => {
  const savedOutcome = subGoal.managerOutcome ?? null;
  const savedComment = subGoal.managerComment ?? "";

  const [outcome, setOutcome] = useState(savedOutcome);
  const [comment, setComment] = useState(savedComment);

  const hasChanges = outcome !== savedOutcome || comment.trim() !== savedComment;
  const canSave = outcome !== null && hasChanges && !isSaving;

  const handleSave = () => {
    onVerify({ goalId, subGoalId: subGoal.id, outcome, comment: comment.trim() });
  };

  return (
    <li className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="w-5 shrink-0 text-xs font-semibold text-muted-foreground/60 tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[15px] font-medium text-foreground">{subGoal.title}</span>
        </div>

        <div className="flex items-center gap-2 pl-8 lg:pl-0">
          <span className="text-xs text-muted-foreground">
            {GOAL_VERIFICATION_MESSAGES.EMPLOYEE_MARKED}
          </span>
          <OutcomeChip outcome={subGoal.employeeOutcome} />
        </div>
      </div>

      <div className="ml-8 flex flex-col gap-3 rounded-band border border-primary/10 bg-secondary/60 px-4 py-3">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <BadgeCheck className="size-4" strokeWidth={2} aria-hidden="true" />
          {GOAL_VERIFICATION_MESSAGES.YOUR_VERIFICATION}
        </span>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`manager-outcome-${subGoal.id}`}
            className="text-sm font-medium text-foreground"
          >
            Verification outcome
          </label>

          <select
            id={`manager-outcome-${subGoal.id}`}
            name={`manager-outcome-${subGoal.id}`}
            value={outcome ?? ""}
            disabled={isSaving}
            onChange={(event) => setOutcome(event.target.value || null)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="" disabled>
              Select an outcome
            </option>

            {OUTCOME_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`comment-${subGoal.id}`}
            className="text-sm font-medium text-foreground"
          >
            {GOAL_VERIFICATION_MESSAGES.COMMENT_LABEL}
          </label>

          <textarea
            id={`comment-${subGoal.id}`}
            value={comment}
            rows={2}
            onChange={(event) => setComment(event.target.value)}
            className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </div>

        <div>
          <button
            type="button"
            disabled={!canSave}
            onClick={handleSave}
            className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving
              ? GOAL_VERIFICATION_MESSAGES.SAVING
              : GOAL_VERIFICATION_MESSAGES.SAVE}
          </button>
        </div>
      </div>
    </li>
  );
};

export default SubGoalVerification;
