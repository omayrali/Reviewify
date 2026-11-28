import { Pencil, Plus, Trash2 } from "lucide-react";

import GoalStatusChip from "@/components/common/GoalStatusChip";
import SectionCard from "@/components/common/SectionCard";
import { Button } from "@/components/ui/button";
import { GOAL_VERIFICATION_MESSAGES, MANAGER_MESSAGES } from "@/constants";
import { formatShortDate } from "@/utils/date.util";
import { isTargetDatePassed } from "@/utils/goal.util";

import SubGoalVerification from "./SubGoalVerification";

const countVerified = (goal) => {
  return goal.subGoals.filter((subGoal) => subGoal.managerOutcome).length;
};

const GoalVerificationCard = ({
  goal,
  savingSubGoalId,
  onVerify,
  onEdit,
  onDelete,
  onAddSubGoal,
  onRenameSubGoal,
  onDeleteSubGoal,
}) => {
  const isLocked = isTargetDatePassed(goal.targetDate);
  const verified = countVerified(goal);

  return (
    <SectionCard title={goal.title} action={<GoalStatusChip status={goal.status} />}>
      {goal.description && <p className="text-sm text-muted-foreground">{goal.description}</p>}
      <p className="mt-2 text-sm text-foreground">
        {GOAL_VERIFICATION_MESSAGES.TARGET_DATE_LINE(formatShortDate(goal.targetDate))} ·{" "}
        {MANAGER_MESSAGES.SUB_GOALS_VERIFIED(verified, goal.subGoals.length)}
      </p>
      {isLocked && <p className="mt-1 text-sm text-muted-foreground">{GOAL_VERIFICATION_MESSAGES.EMPLOYEE_LOCKED_NOTE}</p>}

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr>
              <th className="pb-3 font-medium">{GOAL_VERIFICATION_MESSAGES.SUB_GOAL_COLUMN}</th>
              <th className="pb-3 font-medium">{GOAL_VERIFICATION_MESSAGES.EMPLOYEE_MARKED}</th>
              <th className="pb-3 font-medium">{GOAL_VERIFICATION_MESSAGES.YOUR_VERIFICATION}</th>
              <th className="pb-3 font-medium">
                <span className="sr-only">{MANAGER_MESSAGES.ACTIONS_COLUMN}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {goal.subGoals.map((subGoal) => (
              <SubGoalVerification
                key={subGoal.id}
                goalId={goal.id}
                subGoal={subGoal}
                isSaving={savingSubGoalId === subGoal.id}
                onVerify={onVerify}
                onRename={() => onRenameSubGoal(goal, subGoal)}
                onDelete={() => onDeleteSubGoal(goal, subGoal)}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
        <Button variant="outline" size="sm" onClick={() => onAddSubGoal(goal)}>
          <Plus aria-hidden="true" />
          {GOAL_VERIFICATION_MESSAGES.ADD_SUB_GOAL}
        </Button>
        <Button variant="outline" size="sm" onClick={() => onEdit(goal)}>
          <Pencil aria-hidden="true" />
          {GOAL_VERIFICATION_MESSAGES.EDIT}
        </Button>
        <Button variant="outline" size="sm" onClick={() => onDelete(goal)}>
          <Trash2 aria-hidden="true" />
          {GOAL_VERIFICATION_MESSAGES.DELETE}
        </Button>
      </div>
    </SectionCard>
  );
};

export default GoalVerificationCard;
