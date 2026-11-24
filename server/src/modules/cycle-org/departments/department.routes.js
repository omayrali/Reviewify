import { Router } from "express";

import { ROLES } from "../../../common/constants/index.js";
import { authenticate, authorize } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import {
  createDepartment,
  deleteDepartment,
  getDepartment,
  listDepartments,
  updateDepartment,
} from "./department.controller.js";
import {
  createDepartmentSchema,
  departmentIdParamsSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
} from "./department.validation.js";

export const departmentRouter = Router();

departmentRouter.get(
  "/",
  authenticate,
  authorize(ROLES.HR),
  validate({ query: listDepartmentsQuerySchema }),
  listDepartments,
);

departmentRouter.get(
  "/:departmentId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: departmentIdParamsSchema }),
  getDepartment,
);

departmentRouter.post(
  "/",
  authenticate,
  authorize(ROLES.HR),
  validate({ body: createDepartmentSchema }),
  createDepartment,
);

departmentRouter.patch(
  "/:departmentId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: departmentIdParamsSchema, body: updateDepartmentSchema }),
  updateDepartment,
);

departmentRouter.delete(
  "/:departmentId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: departmentIdParamsSchema }),
  deleteDepartment,
);
