import { Router } from "express";

import { authenticate } from "../../common/middlewares/auth.middleware.js";
import { uploadEvidence as uploadEvidenceFiles } from "../../common/middlewares/upload.middleware.js";
import { validate } from "../../common/middlewares/validation.middleware.js";
import { EVIDENCE_FIELD_NAME } from "../../common/constants/index.js";
import { goalRouter } from "./goals/goal.routes.js";
import { reopenRouter } from "./reopen-requests/reopen.routes.js";
import {
  deleteEvidence,
  getCurrentSelfAssessment,
  getEvidenceLink,
  getSelfAssessment,
  saveDraft,
  submitSelfAssessment,
  uploadEvidence,
} from "./self-assessment.controller.js";
import { evidenceParamsSchema, reviewIdParamsSchema, saveDraftSchema } from "./self-assessment.validation.js";

const router = Router();

router.use("/goals", goalRouter);
router.use("/reopen-requests", reopenRouter);

router.get("/current", authenticate, getCurrentSelfAssessment);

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

router.post(
  "/:reviewId/evidence",
  authenticate,
  uploadEvidenceFiles.array(EVIDENCE_FIELD_NAME),
  validate({ params: reviewIdParamsSchema }),
  uploadEvidence,
);

router.get(
  "/:reviewId/evidence/:fileId",
  authenticate,
  validate({ params: evidenceParamsSchema }),
  getEvidenceLink,
);

router.delete(
  "/:reviewId/evidence/:fileId",
  authenticate,
  validate({ params: evidenceParamsSchema }),
  deleteEvidence,
);

export const selfAssessmentModule = { path: "/self-assessment", router };
