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

  return { marked, total, share: total ? marked / total : 0 };
};

export const getGoalsSummary = (goals) => {
  const subGoals = goals.flatMap((goal) => goal.subGoals);

  return {
    goalCount: goals.length,
    subGoalCount: subGoals.length,
    markedCount: subGoals.filter((subGoal) => subGoal.employeeOutcome).length,
    verifiedCount: subGoals.filter((subGoal) => subGoal.managerOutcome).length,
  };
};
