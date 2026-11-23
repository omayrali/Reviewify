import { ACCESS_COOKIE_NAME, AUTH_MESSAGES } from "../constants/index.js";
import { decodeToken } from "../services/token.service.js";
import {
  ForbiddenException,
  UnauthorizedException,
} from "../utils/errorHandler.util.js";

export const authenticate = (req, _res, next) => {
  let token = req.cookies[ACCESS_COOKIE_NAME];

  const authHeader = req.headers.authorization;

  if (!token && authHeader) {
    const [scheme, bearerToken] = authHeader.split(" ");
    if (scheme === "Bearer") {
      token = bearerToken;
    }
  }

  if (!token) {
    throw new UnauthorizedException(AUTH_MESSAGES.AUTHENTICATION_REQUIRED);
  }

  const { id, email, role, sid, jti, iat, exp } = decodeToken({ token, type: "access" });

  req.user = { id, email, role };
  req.decoded = { sid, jti, iat, exp };

  next();
};

export const authorize = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      throw new UnauthorizedException(AUTH_MESSAGES.AUTHENTICATION_REQUIRED);
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenException(AUTH_MESSAGES.FORBIDDEN);
    }

    next();
  };
};
