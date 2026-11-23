import { randomUUID } from "node:crypto";

import { AUTH_MESSAGES } from "../../common/constants/index.js";
import { prisma } from "../../common/database/prisma.js";
import { securityService } from "../../common/services/security.service.js";
import {
  decodeToken,
  generateTokens,
} from "../../common/services/token.service.js";
import {
  BadRequestException,
  UnauthorizedException,
} from "../../common/utils/errorHandler.util.js";

export const login = async ({ email, password }) => {
  const employee = await prisma.employee.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!employee || !employee.isActive) {
    throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
  }

  const passwordMatches = await securityService.verify(
    employee.passwordHash,
    password,
  );
  if (!passwordMatches) {
    throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
  }

  const sessionId = randomUUID();

  const { accessToken, refreshToken, tokensInfo } = generateTokens({
    id: employee.id,
    email: employee.email,
    role: employee.role,
    sessionId,
  });

  await prisma.session.create({
    data: {
      id: sessionId,
      employeeId: employee.id,
      refreshJti: tokensInfo.refresh.jti,
      expiresAt: tokensInfo.refresh.expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
    employee: {
      id: employee.id,
      fullName: employee.fullName,
      email: employee.email,
      role: employee.role,
    },
  };
};

export const getMe = async (employeeId) => {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      department: { select: { id: true, name: true } },
      manager: { select: { id: true, fullName: true, email: true } },
    },
  });

  if (!employee || !employee.isActive) {
    throw new UnauthorizedException(AUTH_MESSAGES.ACCOUNT_NOT_FOUND);
  }

  return {
    id: employee.id,
    fullName: employee.fullName,
    email: employee.email,
    role: employee.role,
    department: employee.department,
    manager: employee.manager,
  };
};

const revokeSession = async (sessionId) => {
  await prisma.session.update({
    where: { id: sessionId },
    data: { revoked: true },
  });
};

export const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new UnauthorizedException(AUTH_MESSAGES.AUTHENTICATION_REQUIRED);
  }

  const { sid, jti } = decodeToken({ token: refreshToken, type: "refresh" });

  if (!sid) {
    throw new UnauthorizedException(AUTH_MESSAGES.SESSION_EXPIRED);
  }

  const session = await prisma.session.findUnique({
    where: { id: sid },
    include: { employee: true },
  });

  if (!session || session.revoked || session.expiresAt < new Date()) {
    throw new UnauthorizedException(AUTH_MESSAGES.SESSION_EXPIRED);
  }

  if (session.refreshJti !== jti) {
    await revokeSession(session.id);
    throw new UnauthorizedException(AUTH_MESSAGES.SESSION_EXPIRED);
  }

  const { employee } = session;

  if (!employee.isActive) {
    await revokeSession(session.id);
    throw new UnauthorizedException(AUTH_MESSAGES.ACCOUNT_NOT_FOUND);
  }

  const tokens = generateTokens({
    id: employee.id,
    email: employee.email,
    role: employee.role,
    sessionId: session.id,
  });

  const { count } = await prisma.session.updateMany({
    where: { id: session.id, refreshJti: jti, revoked: false },
    data: {
      refreshJti: tokens.tokensInfo.refresh.jti,
      expiresAt: tokens.tokensInfo.refresh.expiresAt,
    },
  });

  if (count === 0) {
    await revokeSession(session.id);
    throw new UnauthorizedException(AUTH_MESSAGES.SESSION_EXPIRED);
  }

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
};

export const logout = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }

  let sessionId;

  try {
    const { sid } = decodeToken({ token: refreshToken, type: "refresh" });
    sessionId = sid;
  } catch {
    return;
  }

  if (!sessionId) {
    return;
  }

  await prisma.session.updateMany({
    where: { id: sessionId, revoked: false },
    data: { revoked: true },
  });
};

export const changePassword = async ({
  employeeId,
  sessionId,
  currentPassword,
  newPassword,
}) => {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
  });

  if (!employee || !employee.isActive) {
    throw new UnauthorizedException(AUTH_MESSAGES.ACCOUNT_NOT_FOUND);
  }

  const currentPasswordMatches = await securityService.verify(
    employee.passwordHash,
    currentPassword,
  );
  if (!currentPasswordMatches) {
    throw new UnauthorizedException(AUTH_MESSAGES.CURRENT_PASSWORD_INCORRECT);
  }

  if (currentPassword === newPassword) {
    throw new BadRequestException(AUTH_MESSAGES.NEW_PASSWORD_SAME);
  }

  const passwordHash = await securityService.hash(newPassword);

  await prisma.$transaction([
    prisma.employee.update({
      where: { id: employeeId },
      data: { passwordHash },
    }),
    prisma.session.updateMany({
      where: { employeeId, revoked: false, id: { not: sessionId } },
      data: { revoked: true },
    }),
  ]);
};
