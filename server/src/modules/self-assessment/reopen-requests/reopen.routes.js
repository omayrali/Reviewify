import { Router } from "express";

import { authenticate } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import { createReopenRequest, listReopenRequests } from "./reopen.controller.js";
import { createReopenRequestSchema, listReopenRequestsQuerySchema } from "./reopen.validation.js";

export const reopenRouter = Router();

reopenRouter.get("/", authenticate, validate({ query: listReopenRequestsQuerySchema }), listReopenRequests);
reopenRouter.post("/", authenticate, validate({ body: createReopenRequestSchema }), createReopenRequest);
