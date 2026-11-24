import { Router } from "express";

import { authenticate } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import { createGoal, deleteGoal, getGoal, listGoals, updateGoal } from "./goal.controller.js";
import {
  createGoalSchema,
  goalIdParamsSchema,
  listGoalsQuerySchema,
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
