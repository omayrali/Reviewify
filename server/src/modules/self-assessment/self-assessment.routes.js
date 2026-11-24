import { Router } from "express";

import { authenticate } from "../../common/middlewares/auth.middleware.js";
import { validate } from "../../common/middlewares/validation.middleware.js";
import { getSelfAssessment, saveDraft, submitSelfAssessment } from "./self-assessment.controller.js";
import { reviewIdParamsSchema, saveDraftSchema } from "./self-assessment.validation.js";

const router = Router();

router.get("/:reviewId", authenticate, validate({ params: reviewIdParamsSchema }), getSelfAssessment);

router.put(
  "/:reviewId",
  authenticate,
  validate({ params: reviewIdParamsSchema, body: saveDraftSchema }),
  saveDraft,
);

router.post(
  "/:reviewId/submit",
  authenticate,
  validate({ params: reviewIdParamsSchema }),
  submitSelfAssessment,
);

export const selfAssessmentModule = { path: "/self-assessment", router };
