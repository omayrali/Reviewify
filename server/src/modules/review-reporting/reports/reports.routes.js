import { Router } from "express";
import { authenticate } from "../../../common/middlewares/auth.middleware.js";
import { authorize } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import { ROLES } from "../../../common/constants/index.js";
import {
  completionQuerySchema,
  lateQuerySchema,
  historyParamsSchema,
} from "./reports.validation.js";
import * as reportController from "./reports.controller.js";

export const reportRouter = Router();

reportRouter.get(
  "/completion",
  authenticate,
  authorize(ROLES.HR, ROLES.MANAGER),
  validate({ query: completionQuerySchema }),
  reportController.getCompletionReport
);

reportRouter.get(
  "/late",
  authenticate,
  authorize(ROLES.HR, ROLES.MANAGER),
  validate({ query: lateQuerySchema }),
  reportController.getLateReport
);

reportRouter.get(
  "/history/:employeeId",
  authenticate,
  authorize(ROLES.HR, ROLES.MANAGER, ROLES.EMPLOYEE),
  validate({ params: historyParamsSchema }),
  reportController.getEmployeeHistory
);