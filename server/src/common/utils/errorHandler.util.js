import { StatusCodes } from "http-status-codes";

export class HttpException extends Error {
  constructor(message, statusCode, options) {
    super(message, options);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = options?.details;
  }
}

export class BadRequestException extends HttpException {
  constructor(message = "Bad request", options) {
    super(message, StatusCodes.BAD_REQUEST, options);
  }
}

export class UnauthorizedException extends HttpException {
  constructor(message = "Unauthorized", options) {
    super(message, StatusCodes.UNAUTHORIZED, options);
  }
}

export class InternalServerErrorException extends HttpException {
  constructor(message = "Internal server error", options) {
    super(message, StatusCodes.INTERNAL_SERVER_ERROR, options);
  }
}

export class ForbiddenException extends HttpException {
  constructor(message = "Forbidden", options) {
    super(message, StatusCodes.FORBIDDEN, options);
  }
}

export class NotFoundException extends HttpException {
  constructor(message = "Not found", options) {
    super(message, StatusCodes.NOT_FOUND, options);
  }
}

export class ConflictException extends HttpException {
  constructor(message = "Conflict", options) {
    super(message, StatusCodes.CONFLICT, options);
  }
}
