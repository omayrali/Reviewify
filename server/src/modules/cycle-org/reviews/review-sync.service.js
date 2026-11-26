import {
  ACTIVITY_ACTIONS,
  ACTIVITY_MESSAGES,
  ACTIVITY_TARGETS,
  CYCLE_STATUS,
  REVIEW_MESSAGES,
  ROLES,
} from "../../../common/constants/index.js";
import { prisma } from "../../../common/database/prisma.js";
import { callModule } from "../../../common/modules/call-module.js";
import { startOfTodayUtc } from "../../../common/utils/date.util.js";
import { activityLogger } from "../../../common/utils/logger.util.js";

const findActiveCycle = () => {
  return prisma.cycle.findFirst({
    where: { status: CYCLE_STATUS.ACTIVE },
    select: {
      id: true,
      selfAssessmentDeadline: true,
      managerReviewDeadline: true,
      departments: { select: { departmentId: true } },
    },
  });
};

const findEmployee = (employeeId) => {
  return prisma.employee.findUnique({
    where: { id: employeeId },
    select: {
      isActive: true,
      role: true,
      departmentId: true,
      managerId: true,
      manager: { select: { isActive: true, role: true } },
    },
  });
};

const findReview = (cycleId, employeeId) => {
  return prisma.review.findUnique({
    where: { cycleId_employeeId: { cycleId, employeeId } },
    select: {
      id: true,
      managerId: true,
      managerReview: { select: { reviewId: true } },
    },
  });
};

const hasValidManager = (employee) => {
  if (!employee.manager) {
    return false;
  }

  if (!employee.manager.isActive) {
    return false;
  }

  return employee.manager.role === ROLES.MANAGER;
};

const isEligible = (employee, cycle) => {
  if (!employee.isActive) {
    return false;
  }

  if (employee.role !== ROLES.EMPLOYEE && employee.role !== ROLES.MANAGER) {
    return false;
  }

  const departmentIds = cycle.departments.map(
    (department) => department.departmentId,
  );

  if (!departmentIds.includes(employee.departmentId)) {
    return false;
  }

  return hasValidManager(employee);
};

const reassignReview = async (review, employee, actorId) => {
  if (review.managerReview) {
    return;
  }

  if (!hasValidManager(employee)) {
    return;
  }

  if (review.managerId === employee.managerId) {
    return;
  }

  await prisma.review.update({
    where: { id: review.id },
    data: { managerId: employee.managerId },
  });

  await activityLogger({
    actor: actorId,
    action: ACTIVITY_ACTIONS.REVIEW_REASSIGNED,
    targetType: ACTIVITY_TARGETS.REVIEW,
    targetId: review.id,
    message: ACTIVITY_MESSAGES.REVIEW_REASSIGNED,
  });
};

const createReview = async (cycle, employeeId, employee, actorId) => {
  const review = await prisma.review.create({
    data: { cycleId: cycle.id, employeeId, managerId: employee.managerId },
  });

  await activityLogger({
    actor: actorId,
    action: ACTIVITY_ACTIONS.REVIEW_CREATED,
    targetType: ACTIVITY_TARGETS.REVIEW,
    targetId: review.id,
    message: ACTIVITY_MESSAGES.REVIEW_CREATED,
  });

  return review;
};

const addReview = async (cycle, employeeId, employee, actorId) => {
  const today = startOfTodayUtc();

  if (today <= cycle.selfAssessmentDeadline) {
    await createReview(cycle, employeeId, employee, actorId);
    return;
  }

  if (today <= cycle.managerReviewDeadline) {
    const review = await createReview(cycle, employeeId, employee, actorId);

    await callModule("self-assessment", "createSystemReopenRequest", {
      reviewId: review.id,
      employeeId,
      managerId: employee.managerId,
      reason: REVIEW_MESSAGES.JOINED_AFTER_DEADLINE,
    });
  }
};

export const syncActiveCycleReview = async ({ employeeId, actorId }) => {
  const cycle = await findActiveCycle();

  if (!cycle) {
    return;
  }

  const employee = await findEmployee(employeeId);
  const review = await findReview(cycle.id, employeeId);

  if (review) {
    await reassignReview(review, employee, actorId);
    return;
  }

  if (isEligible(employee, cycle)) {
    await addReview(cycle, employeeId, employee, actorId);
  }
};
