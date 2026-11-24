import { ACCESS_MESSAGES, ROLES } from "../constants/index.js";
import { ForbiddenException } from "./errorHandler.util.js";

const isAllowedAsHr = (user) => {
  return user.role === ROLES.HR;
};

const isAllowedAsEmployee = (user, review) => {
  return user.id === review.employeeId;
};

const isAllowedAsManager = (user, review) => {
  return user.id === review.managerId;
};

export const assertReviewAccess = (user, review, { allow }) => {
  if (allow.includes(ROLES.HR) && isAllowedAsHr(user)) {
    return;
  }

  if (allow.includes(ROLES.EMPLOYEE) && isAllowedAsEmployee(user, review)) {
    return;
  }

  if (allow.includes(ROLES.MANAGER) && isAllowedAsManager(user, review)) {
    return;
  }

  throw new ForbiddenException(ACCESS_MESSAGES.REVIEW_ACCESS_DENIED);
};
