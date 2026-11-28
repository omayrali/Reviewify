import {
  ACTIVITY_ACTIONS,
  ACTIVITY_MESSAGES,
  ACTIVITY_TARGETS,
  CYCLE_MESSAGES,
  CYCLE_STATUS,
  ROLES,
  SYSTEM_ACTOR,
} from "../../../common/constants/index.js";
import { prisma } from "../../../common/database/prisma.js";
import { emitEvent, EVENTS } from "../../../common/events/index.js";
import { callModule } from "../../../common/modules/call-module.js";
import { startOfTodayUtc, toUtcDate } from "../../../common/utils/date.util.js";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../../common/utils/errorHandler.util.js";
import {
  activityLogger,
  serverLogger,
} from "../../../common/utils/logger.util.js";
import {
  buildPage,
  getPaginationArgs,
} from "../../../common/utils/pagination.util.js";

const cycleFields = {
  id: true,
  name: true,
  status: true,
  startDate: true,
  endDate: true,
  selfAssessmentDeadline: true,
  managerReviewDeadline: true,
  departments: {
    select: { department: { select: { id: true, name: true } } },
    orderBy: { department: { name: "asc" } },
  },
  criteria: {
    select: { criterion: { select: { id: true, name: true } } },
    orderBy: { criterion: { name: "asc" } },
  },
};

const formatCycle = (cycle) => ({
  ...cycle,
  departments: cycle.departments.map((item) => item.department),
  criteria: cycle.criteria.map((item) => item.criterion),
});

const findCycle = async (cycleId) => {
  const cycle = await prisma.cycle.findUnique({
    where: { id: cycleId },
    select: cycleFields,
  });

  if (!cycle) {
    throw new NotFoundException(CYCLE_MESSAGES.NOT_FOUND);
  }

  return formatCycle(cycle);
};

const assertDraft = (cycle) => {
  if (cycle.status !== CYCLE_STATUS.DRAFT) {
    throw new ConflictException(CYCLE_MESSAGES.NOT_DRAFT);
  }
};

const assertNameAvailable = async (name, cycleId) => {
  const existing = await prisma.cycle.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (existing && existing.id !== cycleId) {
    throw new ConflictException(CYCLE_MESSAGES.NAME_TAKEN);
  }
};

const assertDeadlineOrder = ({
  selfAssessmentDeadline,
  managerReviewDeadline,
  endDate,
}) => {
  if (selfAssessmentDeadline > managerReviewDeadline) {
    throw new BadRequestException(
      CYCLE_MESSAGES.SELF_DEADLINE_AFTER_MANAGER_DEADLINE,
    );
  }

  if (managerReviewDeadline > endDate) {
    throw new BadRequestException(CYCLE_MESSAGES.MANAGER_DEADLINE_AFTER_END);
  }
};

const assertValidDates = ({
  startDate,
  selfAssessmentDeadline,
  managerReviewDeadline,
  endDate,
}) => {
  if (startDate >= selfAssessmentDeadline) {
    throw new BadRequestException(
      CYCLE_MESSAGES.START_NOT_BEFORE_SELF_DEADLINE,
    );
  }

  assertDeadlineOrder({
    selfAssessmentDeadline,
    managerReviewDeadline,
    endDate,
  });

  if (endDate <= startOfTodayUtc()) {
    throw new BadRequestException(CYCLE_MESSAGES.END_NOT_IN_FUTURE);
  }
};

const assertExtendable = (cycle) => {
  if (cycle.status !== CYCLE_STATUS.ACTIVE) {
    throw new ConflictException(CYCLE_MESSAGES.NOT_ACTIVE);
  }

  if (startOfTodayUtc() > cycle.endDate) {
    throw new ConflictException(CYCLE_MESSAGES.ENDED);
  }
};

const getExtendedDate = (newDate, currentDate, message) => {
  if (!newDate) {
    return currentDate;
  }

  const extendedDate = toUtcDate(newDate);

  if (extendedDate <= currentDate) {
    throw new BadRequestException(message);
  }

  if (extendedDate < startOfTodayUtc()) {
    throw new BadRequestException(CYCLE_MESSAGES.NEW_DATE_IN_PAST);
  }

  return extendedDate;
};

const assertDepartmentsExist = async (departmentIds) => {
  const departments = await prisma.department.findMany({
    where: { id: { in: departmentIds } },
  });

  const foundIds = departments.map((department) => department.id);
  const missingIds = departmentIds.filter((id) => !foundIds.includes(id));

  if (missingIds.length > 0) {
    throw new BadRequestException(CYCLE_MESSAGES.DEPARTMENTS_NOT_FOUND, {
      details: missingIds,
    });
  }
};

const assertCriteriaExist = async (criterionIds) => {
  const criteria = await prisma.criterion.findMany({
    where: { id: { in: criterionIds } },
  });

  const foundIds = criteria.map((criterion) => criterion.id);
  const missingIds = criterionIds.filter((id) => !foundIds.includes(id));

  if (missingIds.length > 0) {
    throw new BadRequestException(CYCLE_MESSAGES.CRITERIA_NOT_FOUND, {
      details: missingIds,
    });
  }
};

const assertNoActiveCycle = async () => {
  const activeCycle = await prisma.cycle.findFirst({
    where: { status: CYCLE_STATUS.ACTIVE },
  });

  if (activeCycle) {
    throw new ConflictException(CYCLE_MESSAGES.ANOTHER_CYCLE_ACTIVE);
  }
};

const assertHasDepartmentsAndCriteria = (cycle) => {
  if (cycle.departments.length === 0) {
    throw new BadRequestException(CYCLE_MESSAGES.NO_DEPARTMENTS_OR_CRITERIA);
  }

  if (cycle.criteria.length === 0) {
    throw new BadRequestException(CYCLE_MESSAGES.NO_DEPARTMENTS_OR_CRITERIA);
  }
};

const assertCanStartToday = (cycle) => {
  const today = startOfTodayUtc();

  if (today < cycle.startDate) {
    throw new ConflictException(CYCLE_MESSAGES.NOT_STARTED_YET);
  }

  if (today > cycle.selfAssessmentDeadline) {
    throw new ConflictException(CYCLE_MESSAGES.SELF_DEADLINE_PASSED);
  }
};

const findReviewCandidates = async (cycle) => {
  const departmentIds = cycle.departments.map((department) => department.id);

  return prisma.employee.findMany({
    where: {
      isActive: true,
      departmentId: { in: departmentIds },
      role: { in: [ROLES.EMPLOYEE, ROLES.MANAGER] },
    },
    select: {
      id: true,
      fullName: true,
      role: true,
      manager: { select: { id: true, isActive: true, role: true } },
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

const buildReviews = (cycleId, candidates) => {
  const withoutManager = [];
  const reviews = [];

  for (const candidate of candidates) {
    if (hasValidManager(candidate)) {
      reviews.push({
        cycleId,
        employeeId: candidate.id,
        managerId: candidate.manager.id,
      });
    } else if (candidate.role === ROLES.EMPLOYEE) {
      withoutManager.push({ id: candidate.id, fullName: candidate.fullName });
    }
  }

  if (withoutManager.length > 0) {
    throw new ConflictException(CYCLE_MESSAGES.EMPLOYEES_WITHOUT_MANAGER, {
      details: withoutManager,
    });
  }

  if (reviews.length === 0) {
    throw new ConflictException(CYCLE_MESSAGES.NO_REVIEWS_TO_CREATE);
  }

  return reviews;
};

const countReviews = async (cycleId) => {
  const total = await prisma.review.count({ where: { cycleId } });

  const completed = await prisma.review.count({
    where: { cycleId, managerReview: { isNot: null } },
  });

  return { total, completed };
};

const assertClosable = (cycle) => {
  if (cycle.status !== CYCLE_STATUS.ACTIVE) {
    throw new ConflictException(CYCLE_MESSAGES.CLOSE_NOT_ACTIVE);
  }
};

const assertCanCloseManually = (cycle, reviewCounts) => {
  if (startOfTodayUtc() > cycle.managerReviewDeadline) {
    return;
  }

  if (reviewCounts.completed === reviewCounts.total) {
    return;
  }

  throw new ConflictException(CYCLE_MESSAGES.CLOSE_BEFORE_MANAGER_DEADLINE);
};

const rejectPendingReopenRequests = async (cycleId) => {
  try {
    const { rejectedCount } = await callModule(
      "self-assessment",
      "rejectPendingReopenRequests",
      { cycleId },
    );

    return rejectedCount;
  } catch (error) {
    serverLogger.error(
      { err: error, cycleId },
      CYCLE_MESSAGES.REOPEN_REJECTION_FAILED,
    );

    return null;
  }
};

export const listCycles = async ({ status, search, page, limit }) => {
  const where = { status };

  if (search) {
    where.name = { contains: search, mode: "insensitive" };
  }

  const [cycles, total] = await prisma.$transaction([
    prisma.cycle.findMany({
      where,
      include: { _count: { select: { departments: true, criteria: true } } },
      orderBy: [{ startDate: "desc" }, { id: "asc" }],
      ...getPaginationArgs({ page, limit }),
    }),
    prisma.cycle.count({ where }),
  ]);

  const items = cycles.map((cycle) => ({
    id: cycle.id,
    name: cycle.name,
    status: cycle.status,
    startDate: cycle.startDate,
    endDate: cycle.endDate,
    selfAssessmentDeadline: cycle.selfAssessmentDeadline,
    managerReviewDeadline: cycle.managerReviewDeadline,
    departmentCount: cycle._count.departments,
    criterionCount: cycle._count.criteria,
  }));

  return buildPage({ items, total, page, limit });
};

export const getActiveCycle = async ({ user }) => {
  const cycle = await prisma.cycle.findFirst({
    where: { status: CYCLE_STATUS.ACTIVE },
    select: cycleFields,
  });

  if (!cycle) {
    throw new NotFoundException(CYCLE_MESSAGES.NO_ACTIVE_CYCLE);
  }

  const activeCycle = formatCycle(cycle);

  if (user.role !== ROLES.HR) {
    delete activeCycle.departments;
  }

  if (user.role === ROLES.EMPLOYEE) {
    delete activeCycle.managerReviewDeadline;
  }

  return activeCycle;
};

export const getCycle = async ({ cycleId }) => {
  const cycle = await findCycle(cycleId);
  const reviewCounts = await countReviews(cycleId);

  return { ...cycle, reviewCounts };
};

export const createCycle = async ({
  user,
  name,
  startDate,
  endDate,
  selfAssessmentDeadline,
  managerReviewDeadline,
  departmentIds,
  criterionIds,
}) => {
  const dates = {
    startDate: toUtcDate(startDate),
    endDate: toUtcDate(endDate),
    selfAssessmentDeadline: toUtcDate(selfAssessmentDeadline),
    managerReviewDeadline: toUtcDate(managerReviewDeadline),
  };

  assertValidDates(dates);
  await assertNameAvailable(name);
  await assertDepartmentsExist(departmentIds);
  await assertCriteriaExist(criterionIds);

  const cycle = await prisma.$transaction(async (tx) => {
    const created = await tx.cycle.create({
      data: { name, status: CYCLE_STATUS.DRAFT, ...dates },
    });

    await tx.cycleDepartment.createMany({
      data: departmentIds.map((departmentId) => ({
        cycleId: created.id,
        departmentId,
      })),
    });

    await tx.cycleCriterion.createMany({
      data: criterionIds.map((criterionId) => ({
        cycleId: created.id,
        criterionId,
      })),
    });

    return created;
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.CYCLE_CREATED,
    targetType: ACTIVITY_TARGETS.CYCLE,
    targetId: cycle.id,
    message: ACTIVITY_MESSAGES.CYCLE_CREATED,
  });

  return findCycle(cycle.id);
};

export const updateCycle = async ({
  user,
  cycleId,
  name,
  startDate,
  endDate,
  selfAssessmentDeadline,
  managerReviewDeadline,
  departmentIds,
  criterionIds,
}) => {
  const cycle = await findCycle(cycleId);
  assertDraft(cycle);

  const dates = {
    startDate: startDate ? toUtcDate(startDate) : cycle.startDate,
    endDate: endDate ? toUtcDate(endDate) : cycle.endDate,
    selfAssessmentDeadline: selfAssessmentDeadline
      ? toUtcDate(selfAssessmentDeadline)
      : cycle.selfAssessmentDeadline,
    managerReviewDeadline: managerReviewDeadline
      ? toUtcDate(managerReviewDeadline)
      : cycle.managerReviewDeadline,
  };

  assertValidDates(dates);

  if (name) {
    await assertNameAvailable(name, cycleId);
  }

  if (departmentIds) {
    await assertDepartmentsExist(departmentIds);
  }

  if (criterionIds) {
    await assertCriteriaExist(criterionIds);
  }

  await prisma.$transaction(async (tx) => {
    await tx.cycle.update({
      where: { id: cycleId },
      data: { name, ...dates },
    });

    if (departmentIds) {
      await tx.cycleDepartment.deleteMany({ where: { cycleId } });
      await tx.cycleDepartment.createMany({
        data: departmentIds.map((departmentId) => ({ cycleId, departmentId })),
      });
    }

    if (criterionIds) {
      await tx.cycleCriterion.deleteMany({ where: { cycleId } });
      await tx.cycleCriterion.createMany({
        data: criterionIds.map((criterionId) => ({ cycleId, criterionId })),
      });
    }
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.CYCLE_UPDATED,
    targetType: ACTIVITY_TARGETS.CYCLE,
    targetId: cycleId,
    message: ACTIVITY_MESSAGES.CYCLE_UPDATED,
  });

  return findCycle(cycleId);
};

export const extendDeadlines = async ({
  user,
  cycleId,
  selfAssessmentDeadline,
  managerReviewDeadline,
  endDate,
}) => {
  const cycle = await findCycle(cycleId);
  assertExtendable(cycle);

  const dates = {
    selfAssessmentDeadline: getExtendedDate(
      selfAssessmentDeadline,
      cycle.selfAssessmentDeadline,
      CYCLE_MESSAGES.SELF_DEADLINE_NOT_EXTENDED,
    ),
    managerReviewDeadline: getExtendedDate(
      managerReviewDeadline,
      cycle.managerReviewDeadline,
      CYCLE_MESSAGES.MANAGER_DEADLINE_NOT_EXTENDED,
    ),
    endDate: getExtendedDate(
      endDate,
      cycle.endDate,
      CYCLE_MESSAGES.END_NOT_EXTENDED,
    ),
  };

  assertDeadlineOrder(dates);

  await prisma.cycle.update({ where: { id: cycleId }, data: dates });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.CYCLE_DEADLINES_EXTENDED,
    targetType: ACTIVITY_TARGETS.CYCLE,
    targetId: cycleId,
    message: ACTIVITY_MESSAGES.CYCLE_DEADLINES_EXTENDED,
  });

  await emitEvent(EVENTS.CYCLE_DEADLINES_EXTENDED, { cycleId });

  return findCycle(cycleId);
};

export const deleteCycle = async ({ user, cycleId }) => {
  const cycle = await findCycle(cycleId);
  assertDraft(cycle);

  await prisma.$transaction([
    prisma.cycleDepartment.deleteMany({ where: { cycleId } }),
    prisma.cycleCriterion.deleteMany({ where: { cycleId } }),
    prisma.cycle.delete({ where: { id: cycleId } }),
  ]);

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.CYCLE_DELETED,
    targetType: ACTIVITY_TARGETS.CYCLE,
    targetId: cycleId,
    message: ACTIVITY_MESSAGES.CYCLE_DELETED,
  });
};

export const activateCycle = async ({ cycleId, actorId }) => {
  const cycle = await findCycle(cycleId);
  assertDraft(cycle);
  await assertNoActiveCycle();
  assertHasDepartmentsAndCriteria(cycle);
  assertCanStartToday(cycle);

  const candidates = await findReviewCandidates(cycle);
  const reviews = buildReviews(cycleId, candidates);

  await prisma.$transaction([
    prisma.cycle.update({
      where: { id: cycleId },
      data: { status: CYCLE_STATUS.ACTIVE },
    }),
    prisma.review.createMany({ data: reviews }),
  ]);

  await activityLogger({
    actor: actorId,
    action: ACTIVITY_ACTIONS.CYCLE_ACTIVATED,
    targetType: ACTIVITY_TARGETS.CYCLE,
    targetId: cycleId,
    message: ACTIVITY_MESSAGES.CYCLE_ACTIVATED,
  });

  await emitEvent(EVENTS.CYCLE_ACTIVATED, { cycleId });

  const activatedCycle = await findCycle(cycleId);

  return { cycle: activatedCycle, reviewsCreated: reviews.length };
};

export const closeCycle = async ({ cycleId, actorId }) => {
  const cycle = await findCycle(cycleId);
  assertClosable(cycle);

  const reviewCounts = await countReviews(cycleId);

  if (actorId !== SYSTEM_ACTOR) {
    assertCanCloseManually(cycle, reviewCounts);
  }

  await prisma.cycle.update({
    where: { id: cycleId },
    data: { status: CYCLE_STATUS.CLOSED },
  });

  const rejectedCount = await rejectPendingReopenRequests(cycleId);

  await activityLogger({
    actor: actorId,
    action: ACTIVITY_ACTIONS.CYCLE_CLOSED,
    targetType: ACTIVITY_TARGETS.CYCLE,
    targetId: cycleId,
    message: ACTIVITY_MESSAGES.CYCLE_CLOSED,
  });

  await emitEvent(EVENTS.CYCLE_CLOSED, { cycleId });

  const closedCycle = await findCycle(cycleId);

  return {
    cycle: closedCycle,
    summary: {
      totalReviews: reviewCounts.total,
      completedReviews: reviewCounts.completed,
      notCompletedReviews: reviewCounts.total - reviewCounts.completed,
      rejectedReopenRequests: rejectedCount,
    },
  };
};

export const runDailyCycleJob = async () => {
  const today = startOfTodayUtc();

  const endedCycle = await prisma.cycle.findFirst({
    where: { status: CYCLE_STATUS.ACTIVE, endDate: { lt: today } },
  });

  if (endedCycle) {
    await closeCycle({ cycleId: endedCycle.id, actorId: SYSTEM_ACTOR });
  }

  const startingCycle = await prisma.cycle.findFirst({
    where: { status: CYCLE_STATUS.DRAFT, startDate: { lte: today } },
    orderBy: { startDate: "asc" },
  });

  if (startingCycle) {
    await activateCycle({ cycleId: startingCycle.id, actorId: SYSTEM_ACTOR });
  }

  return {
    closedCycleId: endedCycle?.id ?? null,
    activatedCycleId: startingCycle?.id ?? null,
  };
};
