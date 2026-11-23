import { Router } from "express";

import { authLimiter } from "../../common/middlewares/rateLimit.middleware.js";
import { validate } from "../../common/middlewares/validation.middleware.js";
import { getCsrfToken, login } from "./auth.controller.js";
import { loginSchema } from "./auth.validation.js";

const router = Router();

router.get("/csrf-token", getCsrfToken);
router.post("/login", authLimiter, validate({ body: loginSchema }), login);

export const authModule = { path: "/auth", router };
