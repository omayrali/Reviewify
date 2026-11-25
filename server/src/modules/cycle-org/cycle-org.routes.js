import { Router } from "express";

import { criterionRouter } from "./criteria/criterion.routes.js";
import { cycleRouter } from "./cycles/cycle.routes.js";
import { departmentRouter } from "./departments/department.routes.js";
import { employeeRouter } from "./employees/employee.routes.js";

const router = Router();

router.use("/departments", departmentRouter);
router.use("/employees", employeeRouter);
router.use("/criteria", criterionRouter);
router.use("/cycles", cycleRouter);

export const cycleOrgModule = { path: "/cycle-org", router };
