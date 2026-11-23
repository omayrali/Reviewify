import { Router } from "express";

import { authenticate } from "../../common/middlewares/auth.middleware.js";
import { authLimiter } from "../../common/middlewares/rateLimit.middleware.js";
import { validate } from "../../common/middlewares/validation.middleware.js";
import { getCsrfToken, getMe, login, logout, refresh } from "./auth.controller.js";
import { loginSchema } from "./auth.validation.js";

const router = Router();

router.get("/csrf-token", getCsrfToken);
router.post("/login", authLimiter, validate({ body: loginSchema }), login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);

export const authModule = { path: "/auth", router };
