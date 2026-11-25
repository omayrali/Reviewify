import { Router } from "express";

import { authenticate } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import { createReopenRequest, decideReopenRequest, listReopenRequests } from "./reopen.controller.js";
import {
  createReopenRequestSchema,
  decideReopenRequestSchema,
  listReopenRequestsQuerySchema,
  reopenRequestIdParamsSchema,
} from "./reopen.validation.js";

export const reopenRouter = Router();

reopenRouter.get("/", authenticate, validate({ query: listReopenRequestsQuerySchema }), listReopenRequests);
reopenRouter.post("/", authenticate, validate({ body: createReopenRequestSchema }), createReopenRequest);
reopenRouter.patch(
  "/:reopenRequestId/decision",
  authenticate,
  validate({ params: reopenRequestIdParamsSchema, body: decideReopenRequestSchema }),
  decideReopenRequest,
);
