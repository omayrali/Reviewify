import { GOALS_PAGE_LIMIT } from "@/constants";
import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

// TODO: confirm these paths against the final API contract.
export const GOAL_ENDPOINTS = Object.freeze({
  LIST: "/self-assessment/goals",
  DETAIL: (goalId) => `/self-assessment/goals/${goalId}`,
  SUB_GOALS: (goalId) => `/self-assessment/goals/${goalId}/sub-goals`,
  SUB_GOAL: (goalId, subGoalId) => `/self-assessment/goals/${goalId}/sub-goals/${subGoalId}`,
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

export const createGoal = async ({ reviewId, title, description, targetDate, subGoals }) => {
  const response = await apiClient.post(GOAL_ENDPOINTS.LIST, { reviewId, title, description, targetDate, subGoals });
  const { goal } = getResponseData(response);

  return goal;
};

export const updateGoal = async (goalId, data) => {
  const response = await apiClient.patch(GOAL_ENDPOINTS.DETAIL(goalId), data);
  const { goal } = getResponseData(response);

  return goal;
};

export const deleteGoal = async (goalId) => {
  await apiClient.delete(GOAL_ENDPOINTS.DETAIL(goalId));
};

export const addSubGoal = async (goalId, { title }) => {
  const response = await apiClient.post(GOAL_ENDPOINTS.SUB_GOALS(goalId), { title });
  const { goal } = getResponseData(response);

  return goal;
};

export const updateSubGoal = async (goalId, subGoalId, { title }) => {
  const response = await apiClient.patch(GOAL_ENDPOINTS.SUB_GOAL(goalId, subGoalId), { title });
  const { goal } = getResponseData(response);

  return goal;
};

export const deleteSubGoal = async (goalId, subGoalId) => {
  const response = await apiClient.delete(GOAL_ENDPOINTS.SUB_GOAL(goalId, subGoalId));
  const { goal } = getResponseData(response);

  return goal;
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