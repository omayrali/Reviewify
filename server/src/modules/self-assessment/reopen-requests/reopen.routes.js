import { Router } from "express";

import { authenticate } from "../../../common/middlewares/auth.middleware.js";
import { validate } from "../../../common/middlewares/validation.middleware.js";
import { createReopenRequest } from "./reopen.controller.js";
import { createReopenRequestSchema } from "./reopen.validation.js";

export const reopenRouter = Router();

reopenRouter.post("/", authenticate, validate({ body: createReopenRequestSchema }), createReopenRequest);
