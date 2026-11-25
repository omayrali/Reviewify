import { Router } from "express";
import { managerReviewRouter } from "./manager-reviews/manager-review.routes.js";
import { reportRouter } from "./reports/report.routes.js";
import { notificationRouter } from "./notifications/notification.routes.js";

const router = Router();

router.use("/manager-reviews", managerReviewRouter);
router.use("/reports", reportRouter);
router.use("/notifications", notificationRouter);

export default router;