import { Router } from "express";

import { departmentRouter } from "./departments/department.routes.js";
import { employeeRouter } from "./employees/employee.routes.js";

const router = Router();

router.use("/departments", departmentRouter);
router.use("/employees", employeeRouter);

export const cycleOrgModule = { path: "/cycle-org", router };
