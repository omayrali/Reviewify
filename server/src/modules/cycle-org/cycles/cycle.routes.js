import { Router } from "express";

import { ROLES } from "../../../common/constants/index.js";
import { authenticate, authorize } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import {
  activateCycle,
  closeCycle,
  createCycle,
  deleteCycle,
  extendDeadlines,
  getActiveCycle,
  getCycle,
  listCycles,
  updateCycle,
} from "./cycle.controller.js";
import {
  createCycleSchema,
  cycleIdParamsSchema,
  extendDeadlinesSchema,
  listCyclesQuerySchema,
  updateCycleSchema,
} from "./cycle.validation.js";

export const cycleRouter = Router();

cycleRouter.get(
  "/",
  authenticate,
  authorize(ROLES.HR),
  validate({ query: listCyclesQuerySchema }),
  listCycles,
);

cycleRouter.get("/active", authenticate, getActiveCycle);

cycleRouter.get(
  "/:cycleId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: cycleIdParamsSchema }),
  getCycle,
);

cycleRouter.post(
  "/",
  authenticate,
  authorize(ROLES.HR),
  validate({ body: createCycleSchema }),
  createCycle,
);

cycleRouter.patch(
  "/:cycleId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: cycleIdParamsSchema, body: updateCycleSchema }),
  updateCycle,
);

cycleRouter.patch(
  "/:cycleId/deadlines",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: cycleIdParamsSchema, body: extendDeadlinesSchema }),
  extendDeadlines,
);

cycleRouter.delete(
  "/:cycleId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: cycleIdParamsSchema }),
  deleteCycle,
);

cycleRouter.post(
  "/:cycleId/activate",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: cycleIdParamsSchema }),
  activateCycle,
);

cycleRouter.post(
  "/:cycleId/close",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: cycleIdParamsSchema }),
  closeCycle,
);
