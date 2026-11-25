import { Router } from "express";

import { departmentRouter } from "./departments/department.routes.js";

const router = Router();

router.use("/departments", departmentRouter);

export const cycleOrgModule = { path: "/cycle-org", router };
