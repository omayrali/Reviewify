import express from "express";

import { serverLogger } from "./common/utils/logger.util.js";

export const createApp = () => {
  const app = express();

  app.use(express.json());
  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  return app;
};

export const bootstrap = () => {
  const app = createApp();
  const PORT = process.env.PORT ?? 3000;

  app.listen(PORT, () => serverLogger.info(`Server running on http://localhost:${PORT}`));
};