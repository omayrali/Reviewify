import { Router } from "express";

import { authenticate } from "../../common/middlewares/auth.middleware.js";
import { authLimiter } from "../../common/middlewares/rateLimit.middleware.js";
import { validate } from "../../common/middlewares/validation.middleware.js";
import { changePassword, getCsrfToken, getMe, login, logout, refresh } from "./auth.controller.js";
import { changePasswordSchema, loginSchema } from "./auth.validation.js";

const router = Router();

router.get("/csrf-token", getCsrfToken);
router.post("/login", authLimiter, validate({ body: loginSchema }), login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);
router.patch(
  "/password",
  authLimiter,
  authenticate,
  validate({ body: changePasswordSchema }),
  changePassword,
);

export const authModule = { path: "/auth", router };
