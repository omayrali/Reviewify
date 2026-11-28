import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";

import { API_PREFIX } from "./common/constants/index.js";
import { doubleCsrfProtection } from "./common/middlewares/csrf.middleware.js";
import {
  errorHandler,
  notFoundHandler,
} from "./common/middlewares/error.middleware.js";
import { globalLimiter } from "./common/middlewares/rateLimit.middleware.js";
import { smtpService } from "./common/services/smtp.service.js";
import { serverLogger } from "./common/utils/logger.util.js";
import { validateEnv } from "./configs/env.config.js";
import { authModule } from "./modules/auth/auth.routes.js";
import { cycleOrgModule } from "./modules/cycle-org/cycle-org.routes.js";
import { registerEventListeners } from "./modules/notification/index.js";
import { reviewReportingModule } from "./modules/review-reporting/review-reporting.routes.js";
import { selfAssessmentModule } from "./modules/self-assessment/self-assessment.routes.js";

export const allModules = [
  authModule,
  cycleOrgModule,
  selfAssessmentModule,
  reviewReportingModule,
];

export const createApp = (modules = []) => {
  validateEnv();
  smtpService.checkEmailService();

  const app = express();

  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()),
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(doubleCsrfProtection);
  app.use(express.json());
  app.use(globalLimiter);

  app.get(API_PREFIX, (_req, res) => {
    res.json({
      app: "Reviewify",
      version: "1",
      stage: process.env.NODE_ENV === "production" ? "Production" : "Development",
    });
  });

  app.get(`${API_PREFIX}/health`, (_req, res) => res.json({ status: "ok" }));

  for (const { path, router } of modules) {
    app.use(`${API_PREFIX}${path}`, router);
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export const bootstrap = () => {
  registerEventListeners();
  const app = createApp(allModules);
  const PORT = process.env.PORT ?? 3000;

  app.listen(PORT, () =>
    serverLogger.info(`Server running on http://localhost:${PORT}`),
  );
};
