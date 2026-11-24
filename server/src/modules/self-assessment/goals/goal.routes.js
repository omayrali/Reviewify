import { Router } from "express";

import { authenticate } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import { getGoal, listGoals } from "./goal.controller.js";
import { goalIdParamsSchema, listGoalsQuerySchema } from "./goal.validation.js";

export const goalRouter = Router();

goalRouter.get("/", authenticate, validate({ query: listGoalsQuerySchema }), listGoals);

goalRouter.get("/:goalId", authenticate, validate({ params: goalIdParamsSchema }), getGoal);
