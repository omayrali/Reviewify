import { randomUUID } from "node:crypto";

import { AUTH_MESSAGES } from "../../common/constants/index.js";
import { prisma } from "../../common/database/prisma.js";
import { securityService } from "../../common/services/security.service.js";
import { generateTokens } from "../../common/services/token.service.js";
import { UnauthorizedException } from "../../common/utils/errorHandler.util.js";

export const login = async ({ email, password }) => {
  const employee = await prisma.employee.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!employee || !employee.isActive) {
    throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
  }

  const passwordMatches = await securityService.verify(employee.passwordHash, password);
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
