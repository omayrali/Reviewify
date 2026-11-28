import { useState } from "react";

import Spinner from "@/components/common/Spinner";
import StatusChip from "@/components/common/StatusChip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GOAL_VERIFICATION_MESSAGES, NOT_MARKED_CHIP, OUTCOME_OPTIONS } from "@/constants";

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

const SubGoalVerification = ({ goalId, subGoal, isSaving, onVerify, onRename, onDelete }) => {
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
    <tr className="border-t align-top">
      <td className="py-3 pr-4 font-medium text-foreground">{subGoal.title}</td>
      <td className="py-3 pr-4">
        <OutcomeChip outcome={subGoal.employeeOutcome} />
      </td>
      <td className="py-3 pr-4">
        <div className="flex flex-col gap-2">
          <select
            value={outcome ?? ""}
            disabled={isSaving}
            onChange={(event) => setOutcome(event.target.value || null)}
            aria-label={GOAL_VERIFICATION_MESSAGES.OUTCOME_LABEL(subGoal.title)}
            className="h-9 rounded-band border border-input bg-card px-3 text-sm"
          >
            <option value="" disabled>
              {GOAL_VERIFICATION_MESSAGES.CHOOSE_OUTCOME}
            </option>
            {OUTCOME_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Input
            value={comment}
            disabled={isSaving}
            onChange={(event) => setComment(event.target.value)}
            placeholder={GOAL_VERIFICATION_MESSAGES.COMMENT_PLACEHOLDER}
            aria-label={GOAL_VERIFICATION_MESSAGES.COMMENT_FOR(subGoal.title)}
            className="h-9 rounded-band text-sm"
          />
          <Button size="sm" disabled={!canSave} onClick={handleSave} className="w-fit">
            {isSaving && <Spinner className="size-3.5" />}
            {isSaving ? GOAL_VERIFICATION_MESSAGES.SAVING : GOAL_VERIFICATION_MESSAGES.SAVE}
          </Button>
        </div>
      </td>
      <td className="py-3">
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onRename}>
            {GOAL_VERIFICATION_MESSAGES.RENAME}
          </Button>
          <Button variant="outline" size="sm" onClick={onDelete}>
            {GOAL_VERIFICATION_MESSAGES.DELETE}
          </Button>
        </div>
      </td>
    </tr>
  );
};

export default SubGoalVerification;
