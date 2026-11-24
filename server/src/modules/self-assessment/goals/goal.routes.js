import { Router } from "express";

import { authenticate } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import { createGoal, getGoal, listGoals } from "./goal.controller.js";
import { createGoalSchema, goalIdParamsSchema, listGoalsQuerySchema } from "./goal.validation.js";

export const goalRouter = Router();

goalRouter.get("/", authenticate, validate({ query: listGoalsQuerySchema }), listGoals);

goalRouter.get("/:goalId", authenticate, validate({ params: goalIdParamsSchema }), getGoal);

goalRouter.post("/", authenticate, validate({ body: createGoalSchema }), createGoal);
