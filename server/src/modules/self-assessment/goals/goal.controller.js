import { StatusCodes } from "http-status-codes";

import { GOAL_MESSAGES } from "../../../common/constants/index.js";
import { successRes } from "../../../common/utils/response.util.js";
import * as goalService from "./goal.service.js";

export const listGoals = async (req, res) => {
  const goals = await goalService.listGoals({
    user: req.user,
    reviewId: req.query.reviewId,
    page: req.query.page,
    limit: req.query.limit,
  });

  successRes({ res, status: StatusCodes.OK, message: GOAL_MESSAGES.LIST_FETCHED, data: goals });
};

export const getGoal = async (req, res) => {
  const goal = await goalService.getGoal({
    user: req.user,
    goalId: req.params.goalId,
  });

  successRes({ res, status: StatusCodes.OK, message: GOAL_MESSAGES.FETCHED, data: { goal } });
};

export const createGoal = async (req, res) => {
  const goal = await goalService.createGoal({
    user: req.user,
    reviewId: req.body.reviewId,
    title: req.body.title,
    description: req.body.description,
    targetDate: req.body.targetDate,
    subGoals: req.body.subGoals,
  });

  successRes({ res, status: StatusCodes.CREATED, message: GOAL_MESSAGES.CREATED, data: { goal } });
};

export const updateGoal = async (req, res) => {
  const goal = await goalService.updateGoal({
    user: req.user,
    goalId: req.params.goalId,
    title: req.body.title,
    description: req.body.description,
    targetDate: req.body.targetDate,
    status: req.body.status,
  });

  successRes({ res, status: StatusCodes.OK, message: GOAL_MESSAGES.UPDATED, data: { goal } });
};

export const deleteGoal = async (req, res) => {
  await goalService.deleteGoal({
    user: req.user,
    goalId: req.params.goalId,
  });

  successRes({ res, status: StatusCodes.OK, message: GOAL_MESSAGES.DELETED });
};

export const addSubGoal = async (req, res) => {
  const goal = await goalService.addSubGoal({
    user: req.user,
    goalId: req.params.goalId,
    title: req.body.title,
  });

  successRes({ res, status: StatusCodes.CREATED, message: GOAL_MESSAGES.SUB_GOAL_ADDED, data: { goal } });
};

export const updateSubGoal = async (req, res) => {
  const goal = await goalService.updateSubGoal({
    user: req.user,
    goalId: req.params.goalId,
    subGoalId: req.params.subGoalId,
    title: req.body.title,
  });

  successRes({ res, status: StatusCodes.OK, message: GOAL_MESSAGES.SUB_GOAL_UPDATED, data: { goal } });
};

export const deleteSubGoal = async (req, res) => {
  const goal = await goalService.deleteSubGoal({
    user: req.user,
    goalId: req.params.goalId,
    subGoalId: req.params.subGoalId,
  });

  successRes({ res, status: StatusCodes.OK, message: GOAL_MESSAGES.SUB_GOAL_DELETED, data: { goal } });
};

export const setEmployeeOutcome = async (req, res) => {
  const goal = await goalService.setEmployeeOutcome({
    user: req.user,
    goalId: req.params.goalId,
    subGoalId: req.params.subGoalId,
    employeeOutcome: req.body.employeeOutcome,
  });

  successRes({ res, status: StatusCodes.OK, message: GOAL_MESSAGES.EMPLOYEE_OUTCOME_SAVED, data: { goal } });
};

export const setManagerOutcome = async (req, res) => {
  const goal = await goalService.setManagerOutcome({
    user: req.user,
    goalId: req.params.goalId,
    subGoalId: req.params.subGoalId,
    managerOutcome: req.body.managerOutcome,
    managerComment: req.body.managerComment,
  });

  successRes({ res, status: StatusCodes.OK, message: GOAL_MESSAGES.MANAGER_OUTCOME_SAVED, data: { goal } });
};
