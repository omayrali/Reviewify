import { Router } from "express";

import { ROLES } from "../../../common/constants/index.js";
import { authenticate, authorize } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import {
  createEmployee,
  deactivateEmployee,
  getEmployee,
  listEmployees,
  listMyTeam,
  reactivateEmployee,
  updateEmployee,
} from "./employee.controller.js";
import {
  createEmployeeSchema,
  employeeIdParamsSchema,
  listEmployeesQuerySchema,
  listMyTeamQuerySchema,
  updateEmployeeSchema,
} from "./employee.validation.js";

export const employeeRouter = Router();

employeeRouter.get(
  "/",
  authenticate,
  authorize(ROLES.HR),
  validate({ query: listEmployeesQuerySchema }),
  listEmployees,
);

employeeRouter.get(
  "/my-team",
  authenticate,
  authorize(ROLES.MANAGER),
  validate({ query: listMyTeamQuerySchema }),
  listMyTeam,
);

employeeRouter.get(
  "/:employeeId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: employeeIdParamsSchema }),
  getEmployee,
);

employeeRouter.post(
  "/",
  authenticate,
  authorize(ROLES.HR),
  validate({ body: createEmployeeSchema }),
  createEmployee,
);

employeeRouter.patch(
  "/:employeeId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: employeeIdParamsSchema, body: updateEmployeeSchema }),
  updateEmployee,
);

employeeRouter.post(
  "/:employeeId/deactivate",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: employeeIdParamsSchema }),
  deactivateEmployee,
);

employeeRouter.post(
  "/:employeeId/reactivate",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: employeeIdParamsSchema }),
  reactivateEmployee,
);
