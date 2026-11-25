import { Router } from "express";

import { ROLES } from "../../../common/constants/index.js";
import { authenticate, authorize } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import { createCriterion, deleteCriterion, listCriteria, updateCriterion } from "./criterion.controller.js";
import {
  createCriterionSchema,
  criterionIdParamsSchema,
  listCriteriaQuerySchema,
  updateCriterionSchema,
} from "./criterion.validation.js";

export const criterionRouter = Router();

criterionRouter.get(
  "/",
  authenticate,
  authorize(ROLES.HR),
  validate({ query: listCriteriaQuerySchema }),
  listCriteria,
);

criterionRouter.post(
  "/",
  authenticate,
  authorize(ROLES.HR),
  validate({ body: createCriterionSchema }),
  createCriterion,
);

criterionRouter.patch(
  "/:criterionId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: criterionIdParamsSchema, body: updateCriterionSchema }),
  updateCriterion,
);

criterionRouter.delete(
  "/:criterionId",
  authenticate,
  authorize(ROLES.HR),
  validate({ params: criterionIdParamsSchema }),
  deleteCriterion,
);
