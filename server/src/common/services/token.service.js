import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";

import {
  InternalServerErrorException,
  UnauthorizedException,
} from "../utils/errorHandler.util.js";

const tokenSecrets = {
  access: process.env.JWT_ACCESS_SECRET,
  refresh: process.env.JWT_REFRESH_SECRET,
};

const tokenExpiry = {
  access: process.env.JWT_ACCESS_EXP,
  refresh: process.env.JWT_REFRESH_EXP,
};

export const generateToken = ({ payload, options, type = "access" }) => {
  try {
    const secretKey = tokenSecrets[type];
    if (!secretKey) throw new Error(`Missing secret for ${type} token`);
    return jwt.sign(payload, secretKey, options);
  } catch (err) {
    throw new InternalServerErrorException("Failed to generate token", {
      cause: err,
    });
  }
};

export const verifyToken = ({ token, type = "access" }) => {
  try {
    const secretKey = tokenSecrets[type];
    if (!secretKey) throw new Error(`Missing secret for ${type} token`);
    return jwt.verify(token, secretKey);
  } catch (err) {
    throw new UnauthorizedException("Invalid or expired token", { cause: err });
  }
};

export const decodeToken = ({ token, type = "access" }) => {
  const { id, email, role, jti, iat, exp } = verifyToken({ token, type });
  return { id, email, role, jti, iat, exp };
};

export const generateTokens = ({ id, email, role }) => {
  const jti = nanoid(25);
  const payload = { id, email, role };

  const accessToken = generateToken({
    payload,
    options: { jwtid: jti, expiresIn: tokenExpiry.access },
  });

  const refreshToken = generateToken({
    type: "refresh",
    payload,
    options: { jwtid: jti, expiresIn: tokenExpiry.refresh },
  });

  return { accessToken, refreshToken };
};
