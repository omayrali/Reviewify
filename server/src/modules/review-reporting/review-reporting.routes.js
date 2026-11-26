import { Router } from "express";
import { managerReviewRouter } from "./manager-reviews/manager-review.routes.js";
import { reportRouter } from "./reports/reports.routes.js";
import { notificationRouter } from "./notifications/notifications.routes.js";

const router = Router();

router.use("/manager-reviews", managerReviewRouter);
router.use("/reports", reportRouter);
router.use("/notifications", notificationRouter);

export const reviewReportingModule = { path: "/review-reporting", router };