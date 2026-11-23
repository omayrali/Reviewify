import { StatusCodes } from "http-status-codes";
import { MulterError } from "multer";

import { AUTH_MESSAGES, MULTER_MESSAGES } from "../constants/index.js";
import { HttpException } from "../utils/errorHandler.util.js";
import { serverLogger } from "../utils/logger.util.js";
import { errorRes } from "../utils/response.util.js";

export const notFoundHandler = (req, res) => {
  errorRes({ res, status: StatusCodes.NOT_FOUND, message: `Cannot ${req.method} ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, _next) => {
  if (err instanceof HttpException && err.statusCode < 500) {
    return errorRes({ res, status: err.statusCode, message: err.message, error: err.details });
  }

  if (err.code === "EBADCSRFTOKEN") {
    return errorRes({ res, status: StatusCodes.FORBIDDEN, message: AUTH_MESSAGES.INVALID_CSRF_TOKEN });
  }

  if (err instanceof MulterError) {
    return errorRes({
      res,
      status: StatusCodes.BAD_REQUEST,
      message: MULTER_MESSAGES[err.code] ?? err.message,
    });
  }

  if (err.status >= 400 && err.status < 500) {
    const message = err.type === "entity.parse.failed" ? "Invalid JSON body" : err.message;
    return errorRes({ res, status: err.status, message });
  }

  serverLogger.error({ err, method: req.method, url: req.originalUrl }, "Unhandled error");
  errorRes({ res, status: StatusCodes.INTERNAL_SERVER_ERROR, message: "Internal server error" });
};
