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
