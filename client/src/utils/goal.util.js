import { getDaysUntil } from "./date.util";

export const getEffectiveOutcome = (subGoal) => {
  return subGoal.managerOutcome ?? subGoal.employeeOutcome;
};

export const isTargetDatePassed = (targetDate) => {
  return getDaysUntil(targetDate) < 0;
};

export const getGoalProgress = (goal) => {
  const total = goal.subGoals.length;
  const marked = goal.subGoals.filter((subGoal) => getEffectiveOutcome(subGoal)).length;

  return { marked, total };
};
