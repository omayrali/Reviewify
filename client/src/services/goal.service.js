import { GOALS_PAGE_LIMIT } from "@/constants";
import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

// TODO: confirm these paths against the final API contract.
export const GOAL_ENDPOINTS = Object.freeze({
  LIST: "/self-assessment/goals",
  EMPLOYEE_OUTCOME: (goalId, subGoalId) => `/self-assessment/goals/${goalId}/sub-goals/${subGoalId}/employee-outcome`,
  MANAGER_OUTCOME: (goalId, subGoalId) => `/self-assessment/goals/${goalId}/sub-goals/${subGoalId}/manager-outcome`,
});

export const listGoals = async (reviewId) => {
  const response = await apiClient.get(GOAL_ENDPOINTS.LIST, {
    params: { reviewId, limit: GOALS_PAGE_LIMIT },
  });
  const { items } = getResponseData(response);

  return items;
};

export const setEmployeeOutcome = async ({ goalId, subGoalId, outcome }) => {
  const response = await apiClient.patch(GOAL_ENDPOINTS.EMPLOYEE_OUTCOME(goalId, subGoalId), {
    employeeOutcome: outcome,
  });
  const { goal } = getResponseData(response);

  return goal;
};

export const setManagerOutcome = async ({ goalId, subGoalId, outcome, comment }) => {
  const response = await apiClient.patch(GOAL_ENDPOINTS.MANAGER_OUTCOME(goalId, subGoalId), {
    managerOutcome: outcome,
    managerComment: comment || undefined,
  });
  const { goal } = getResponseData(response);

  return goal;
};