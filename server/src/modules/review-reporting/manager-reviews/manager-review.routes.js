import { Router } from "express";
import { authenticate } from "../../../common/middlewares/auth.middleware.js";
import {authorize} from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import { ROLES } from "../../../common/constants/index.js";
import {
  pendingQuerySchema,
  reviewIdParamsSchema,
  submitReviewBodySchema,
} from "./manager-review.validation.js";
import * as managerReviewController from "./manager-review.controller.js";

export const managerReviewRouter = Router();

managerReviewRouter.get(
  "/pending",
  authenticate,
  authorize(ROLES.HR, ROLES.MANAGER),
  validate({ query: pendingQuerySchema }),
  managerReviewController.getPendingReviews
);

managerReviewRouter.get(
  "/:reviewId",
  authenticate,
  authorize(ROLES.HR, ROLES.MANAGER),
  validate({ params: reviewIdParamsSchema }),
  managerReviewController.getReviewDetails
);

managerReviewRouter.post(
  "/:reviewId",
  authenticate,
  authorize(ROLES.HR, ROLES.MANAGER),
  validate({ params: reviewIdParamsSchema, body: submitReviewBodySchema }),
  managerReviewController.submitReview
);