import { Router } from "express";

import { authenticate } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import {
  addSubGoal,
  createGoal,
  deleteGoal,
  deleteSubGoal,
  getGoal,
  listGoals,
  updateGoal,
  updateSubGoal,
} from "./goal.controller.js";
import {
  createGoalSchema,
  goalIdParamsSchema,
  listGoalsQuerySchema,
  subGoalBodySchema,
  subGoalParamsSchema,
  updateGoalSchema,
} from "./goal.validation.js";

export const goalRouter = Router();

goalRouter.get("/", authenticate, validate({ query: listGoalsQuerySchema }), listGoals);

goalRouter.get("/:goalId", authenticate, validate({ params: goalIdParamsSchema }), getGoal);

goalRouter.post("/", authenticate, validate({ body: createGoalSchema }), createGoal);

goalRouter.patch(
  "/:goalId",
  authenticate,
  validate({ params: goalIdParamsSchema, body: updateGoalSchema }),
  updateGoal,
);

goalRouter.delete("/:goalId", authenticate, validate({ params: goalIdParamsSchema }), deleteGoal);

goalRouter.post(
  "/:goalId/sub-goals",
  authenticate,
  validate({ params: goalIdParamsSchema, body: subGoalBodySchema }),
  addSubGoal,
);

goalRouter.patch(
  "/:goalId/sub-goals/:subGoalId",
  authenticate,
  validate({ params: subGoalParamsSchema, body: subGoalBodySchema }),
  updateSubGoal,
);

goalRouter.delete(
  "/:goalId/sub-goals/:subGoalId",
  authenticate,
  validate({ params: subGoalParamsSchema }),
  deleteSubGoal,
);
