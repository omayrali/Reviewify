import {
  ACTIVITY_ACTIONS,
  ACTIVITY_MESSAGES,
  ACTIVITY_TARGETS,
  CYCLE_STATUS,
  GOAL_MESSAGES,
  GOAL_STATUS,
  OUTCOME,
  ROLES,
} from "../../../common/constants/index.js";
import { prisma } from "../../../common/database/prisma.js";
import { EVENTS, emitEvent } from "../../../common/events/index.js";
import { assertReviewAccess } from "../../../common/utils/access.util.js";
import { startOfTodayUtc, toUtcDate } from "../../../common/utils/date.util.js";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../../common/utils/errorHandler.util.js";
import { activityLogger } from "../../../common/utils/logger.util.js";
import { buildPage, getPaginationArgs } from "../../../common/utils/pagination.util.js";
import { getReviewContext } from "../self-assessment.service.js";

const goalInclude = {
  subGoals: { orderBy: { createdAt: "asc" } },
};

const assertCycleActive = (cycle) => {
  if (cycle.status !== CYCLE_STATUS.ACTIVE) {
    throw new ConflictException(GOAL_MESSAGES.CYCLE_NOT_ACTIVE);
  }
};

const assertTargetDateWithinCycle = (targetDate, cycle) => {
  if (targetDate > new Date(cycle.endDate)) {
    throw new BadRequestException(GOAL_MESSAGES.TARGET_DATE_AFTER_CYCLE_END);
  }
};

const findGoal = async (goalId) => {
  const goal = await prisma.goal.findUnique({
    where: { id: goalId },
    include: goalInclude,
  });

  if (!goal) {
    throw new NotFoundException(GOAL_MESSAGES.NOT_FOUND);
  }

  return goal;
};

export const listGoals = async ({ user, reviewId, page, limit }) => {
  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, {
    allow: [ROLES.EMPLOYEE, ROLES.MANAGER, ROLES.HR],
  });

  const where = { reviewId: context.review.id };

  const [items, total] = await prisma.$transaction([
    prisma.goal.findMany({
      where,
      include: goalInclude,
      orderBy: [{ targetDate: "asc" }, { id: "asc" }],
      ...getPaginationArgs({ page, limit }),
    }),
    prisma.goal.count({ where }),
  ]);

  return buildPage({ items, total, page, limit });
};

export const getGoal = async ({ user, goalId }) => {
  const goal = await findGoal(goalId);

  const context = await getReviewContext(goal.reviewId);
  assertReviewAccess(user, context.review, {
    allow: [ROLES.EMPLOYEE, ROLES.MANAGER, ROLES.HR],
  });

  return goal;
};

export const createGoal = async ({ user, reviewId, title, description, targetDate, subGoals }) => {
  const context = await getReviewContext(reviewId);
  assertReviewAccess(user, context.review, { allow: [ROLES.MANAGER] });

  assertCycleActive(context.cycle);

  const targetDateValue = toUtcDate(targetDate);
  assertTargetDateWithinCycle(targetDateValue, context.cycle);

  const goal = await prisma.goal.create({
    data: {
      reviewId,
      title,
      description,
      targetDate: targetDateValue,
      status: GOAL_STATUS.IN_PROGRESS,
      subGoals: {
        create: subGoals.map((subGoal) => ({ title: subGoal.title })),
      },
    },
    include: goalInclude,
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.GOAL_CREATED,
    targetType: ACTIVITY_TARGETS.GOAL,
    targetId: goal.id,
    message: ACTIVITY_MESSAGES.GOAL_CREATED,
  });

  return goal;
};

const loadGoalWithContext = async (goalId) => {
  const goal = await findGoal(goalId);
  const context = await getReviewContext(goal.reviewId);
  return { goal, context };
};

const assertStatusChangeAllowed = (cycle) => {
  const deadlinePassed = startOfTodayUtc() > new Date(cycle.selfAssessmentDeadline);

  if (!deadlinePassed) {
    throw new ConflictException(GOAL_MESSAGES.STATUS_BEFORE_DEADLINE);
  }
};

export const updateGoal = async ({ user, goalId, title, description, targetDate, status }) => {
  const { context } = await loadGoalWithContext(goalId);
  assertReviewAccess(user, context.review, { allow: [ROLES.MANAGER] });

  assertCycleActive(context.cycle);

  const data = { title, description, status };

  if (targetDate) {
    data.targetDate = toUtcDate(targetDate);
    assertTargetDateWithinCycle(data.targetDate, context.cycle);
  }

  if (status) {
    assertStatusChangeAllowed(context.cycle);
  }

  const updated = await prisma.goal.update({
    where: { id: goalId },
    data,
    include: goalInclude,
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.GOAL_UPDATED,
    targetType: ACTIVITY_TARGETS.GOAL,
    targetId: goalId,
    message: ACTIVITY_MESSAGES.GOAL_UPDATED,
  });

  return updated;
};

export const deleteGoal = async ({ user, goalId }) => {
  const { context } = await loadGoalWithContext(goalId);
  assertReviewAccess(user, context.review, { allow: [ROLES.MANAGER] });

  assertCycleActive(context.cycle);

  await prisma.goal.delete({ where: { id: goalId } });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.GOAL_DELETED,
    targetType: ACTIVITY_TARGETS.GOAL,
    targetId: goalId,
    message: ACTIVITY_MESSAGES.GOAL_DELETED,
  });
};

const getEffectiveOutcome = (subGoal) => {
  if (subGoal.managerOutcome) {
    return subGoal.managerOutcome;
  }
  return subGoal.employeeOutcome;
};

export const calculateGoalStatus = (subGoals) => {
  const outcomes = subGoals.map(getEffectiveOutcome);

  if (outcomes.some((outcome) => !outcome)) {
    return GOAL_STATUS.IN_PROGRESS;
  }

  if (outcomes.every((outcome) => outcome === OUTCOME.ACHIEVED)) {
    return GOAL_STATUS.ACHIEVED;
  }

  if (outcomes.every((outcome) => outcome === OUTCOME.NOT_ACHIEVED)) {
    return GOAL_STATUS.NOT_ACHIEVED;
  }

  return GOAL_STATUS.PARTIALLY_ACHIEVED;
};

const recalculateGoalStatus = async (tx, goalId) => {
  const subGoals = await tx.subGoal.findMany({ where: { goalId } });

  return tx.goal.update({
    where: { id: goalId },
    data: { status: calculateGoalStatus(subGoals) },
    include: goalInclude,
  });
};

const findSubGoal = async ({ goalId, subGoalId }) => {
  const subGoal = await prisma.subGoal.findFirst({
    where: { id: subGoalId, goalId },
  });

  if (!subGoal) {
    throw new NotFoundException(GOAL_MESSAGES.SUB_GOAL_NOT_FOUND);
  }

  return subGoal;
};

const loadGoalForManager = async ({ user, goalId }) => {
  const { goal, context } = await loadGoalWithContext(goalId);
  assertReviewAccess(user, context.review, { allow: [ROLES.MANAGER] });
  assertCycleActive(context.cycle);
  return goal;
};

const logSubGoalActivity = async ({ user, action, message, subGoalId }) => {
  await activityLogger({
    actor: user.id,
    action,
    targetType: ACTIVITY_TARGETS.SUB_GOAL,
    targetId: subGoalId,
    message,
  });
};

export const addSubGoal = async ({ user, goalId, title }) => {
  await loadGoalForManager({ user, goalId });

  const { subGoal, goal } = await prisma.$transaction(async (tx) => {
    const created = await tx.subGoal.create({ data: { goalId, title } });
    const updatedGoal = await recalculateGoalStatus(tx, goalId);
    return { subGoal: created, goal: updatedGoal };
  });

  await logSubGoalActivity({
    user,
    action: ACTIVITY_ACTIONS.SUB_GOAL_ADDED,
    message: ACTIVITY_MESSAGES.SUB_GOAL_ADDED,
    subGoalId: subGoal.id,
  });

  return goal;
};

export const updateSubGoal = async ({ user, goalId, subGoalId, title }) => {
  await loadGoalForManager({ user, goalId });
  await findSubGoal({ goalId, subGoalId });

  await prisma.subGoal.update({
    where: { id: subGoalId },
    data: { title },
  });

  await logSubGoalActivity({
    user,
    action: ACTIVITY_ACTIONS.SUB_GOAL_UPDATED,
    message: ACTIVITY_MESSAGES.SUB_GOAL_UPDATED,
    subGoalId,
  });

  return findGoal(goalId);
};

export const deleteSubGoal = async ({ user, goalId, subGoalId }) => {
  const goal = await loadGoalForManager({ user, goalId });
  await findSubGoal({ goalId, subGoalId });

  if (goal.subGoals.length <= 1) {
    throw new ConflictException(GOAL_MESSAGES.LAST_SUB_GOAL);
  }

  const updatedGoal = await prisma.$transaction(async (tx) => {
    await tx.subGoal.delete({ where: { id: subGoalId } });
    return recalculateGoalStatus(tx, goalId);
  });

  await logSubGoalActivity({
    user,
    action: ACTIVITY_ACTIONS.SUB_GOAL_DELETED,
    message: ACTIVITY_MESSAGES.SUB_GOAL_DELETED,
    subGoalId,
  });

  return updatedGoal;
};

const assertEmployeeCanMarkOutcome = (cycle) => {
  const deadlinePassed = startOfTodayUtc() > new Date(cycle.selfAssessmentDeadline);

  if (deadlinePassed) {
    throw new ConflictException(GOAL_MESSAGES.EMPLOYEE_OUTCOME_LOCKED);
  }
};

const allSubGoalsMarkedByEmployee = (subGoals) => {
  return subGoals.every((subGoal) => subGoal.employeeOutcome);
};

export const setEmployeeOutcome = async ({ user, goalId, subGoalId, employeeOutcome }) => {
  const { goal, context } = await loadGoalWithContext(goalId);
  assertReviewAccess(user, context.review, { allow: [ROLES.EMPLOYEE] });
  assertCycleActive(context.cycle);
  assertEmployeeCanMarkOutcome(context.cycle);

  await findSubGoal({ goalId, subGoalId });

  const wasReadyBefore = allSubGoalsMarkedByEmployee(goal.subGoals);

  const updatedGoal = await prisma.$transaction(async (tx) => {
    await tx.subGoal.update({
      where: { id: subGoalId },
      data: { employeeOutcome, employeeMarkedAt: new Date() },
    });
    return recalculateGoalStatus(tx, goalId);
  });

  await logSubGoalActivity({
    user,
    action: ACTIVITY_ACTIONS.SUB_GOAL_EMPLOYEE_OUTCOME_SET,
    message: ACTIVITY_MESSAGES.SUB_GOAL_EMPLOYEE_OUTCOME_SET,
    subGoalId,
  });

  const isReadyNow = allSubGoalsMarkedByEmployee(updatedGoal.subGoals);

  if (!wasReadyBefore && isReadyNow) {
    await emitEvent(EVENTS.GOALS_READY_FOR_VERIFICATION, {
      reviewId: context.review.id,
      employeeId: context.review.employeeId,
      managerId: context.review.managerId,
      goalId,
      goalTitle: updatedGoal.title,
    });
  }

  return updatedGoal;
};

export const setManagerOutcome = async ({ user, goalId, subGoalId, managerOutcome, managerComment }) => {
  const { context } = await loadGoalWithContext(goalId);
  assertReviewAccess(user, context.review, { allow: [ROLES.MANAGER] });
  assertCycleActive(context.cycle);

  const subGoal = await findSubGoal({ goalId, subGoalId });

  const updatedGoal = await prisma.$transaction(async (tx) => {
    await tx.subGoal.update({
      where: { id: subGoalId },
      data: { managerOutcome, managerComment, managerVerifiedAt: new Date() },
    });
    return recalculateGoalStatus(tx, goalId);
  });

  await logSubGoalActivity({
    user,
    action: ACTIVITY_ACTIONS.SUB_GOAL_MANAGER_OUTCOME_SET,
    message: ACTIVITY_MESSAGES.SUB_GOAL_MANAGER_OUTCOME_SET,
    subGoalId,
  });

  await emitEvent(EVENTS.SUBGOAL_MARKED, {
    reviewId: context.review.id,
    employeeId: context.review.employeeId,
    managerId: context.review.managerId,
    goalId,
    subGoalId,
    subGoalTitle: subGoal.title,
    managerOutcome,
  });

  return updatedGoal;
};
