import { BadRequestException } from "../utils/errorHandler.util.js";

export const validate = (schemas) => (req, _res, next) => {
  const errors = [];

  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part]);

    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push({ field: [part, ...issue.path].join("."), message: issue.message });
      }
      continue;
    }

    if (part === "query") {
      Object.defineProperty(req, "query", { value: result.data, writable: true, configurable: true });
    } else {
      req[part] = result.data;
    }
  }

  if (errors.length > 0) {
    return next(new BadRequestException("Validation failed", { details: errors }));
  }
  next();
};
