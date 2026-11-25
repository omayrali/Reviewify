import {
  ACTIVITY_ACTIONS,
  ACTIVITY_MESSAGES,
  ACTIVITY_TARGETS,
  CRITERION_MESSAGES,
  CYCLE_STATUS,
} from "../../../common/constants/index.js";
import { prisma } from "../../../common/database/prisma.js";
import {
  ConflictException,
  NotFoundException,
} from "../../../common/utils/errorHandler.util.js";
import { activityLogger } from "../../../common/utils/logger.util.js";
import {
  buildPage,
  getPaginationArgs,
} from "../../../common/utils/pagination.util.js";

const findCriterion = async (criterionId) => {
  const criterion = await prisma.criterion.findUnique({
    where: { id: criterionId },
  });

  if (!criterion) {
    throw new NotFoundException(CRITERION_MESSAGES.NOT_FOUND);
  }

  return criterion;
};

const assertNameAvailable = async (name, criterionId) => {
  const existing = await prisma.criterion.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (existing && existing.id !== criterionId) {
    throw new ConflictException(CRITERION_MESSAGES.NAME_TAKEN);
  }
};

export const listCriteria = async ({ search, page, limit }) => {
  const where = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};

  const [criteria, total] = await prisma.$transaction([
    prisma.criterion.findMany({
      where,
      include: { _count: { select: { cycleCriteria: true } } },
      orderBy: { name: "asc" },
      ...getPaginationArgs({ page, limit }),
    }),
    prisma.criterion.count({ where }),
  ]);

  const items = criteria.map((criterion) => ({
    id: criterion.id,
    name: criterion.name,
    cycleCount: criterion._count.cycleCriteria,
  }));

  return buildPage({ items, total, page, limit });
};

export const createCriterion = async ({ user, name }) => {
  await assertNameAvailable(name);

  const criterion = await prisma.criterion.create({ data: { name } });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.CRITERION_CREATED,
    targetType: ACTIVITY_TARGETS.CRITERION,
    targetId: criterion.id,
    message: ACTIVITY_MESSAGES.CRITERION_CREATED,
  });

  return criterion;
};

export const updateCriterion = async ({ user, criterionId, name }) => {
  const currCriterion = await findCriterion(criterionId);

  if (currCriterion.name === name) {
    throw new ConflictException(CRITERION_MESSAGES.SAME_NAME);
  }

  await assertNameAvailable(name, criterionId);

  const startedCycleCount = await prisma.cycleCriterion.count({
    where: {
      criterionId,
      cycle: { status: { in: [CYCLE_STATUS.ACTIVE, CYCLE_STATUS.CLOSED] } },
    },
  });

  if (startedCycleCount > 0) {
    throw new ConflictException(CRITERION_MESSAGES.USED_IN_STARTED_CYCLE);
  }

  const criterion = await prisma.criterion.update({
    where: { id: criterionId },
    data: { name },
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.CRITERION_UPDATED,
    targetType: ACTIVITY_TARGETS.CRITERION,
    targetId: criterionId,
    message: ACTIVITY_MESSAGES.CRITERION_UPDATED,
  });

  return criterion;
};

export const deleteCriterion = async ({ user, criterionId }) => {
  await findCriterion(criterionId);

  const cycleCount = await prisma.cycleCriterion.count({
    where: { criterionId },
  });

  if (cycleCount > 0) {
    throw new ConflictException(CRITERION_MESSAGES.USED_IN_CYCLE);
  }

  await prisma.criterion.delete({ where: { id: criterionId } });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.CRITERION_DELETED,
    targetType: ACTIVITY_TARGETS.CRITERION,
    targetId: criterionId,
    message: ACTIVITY_MESSAGES.CRITERION_DELETED,
  });
};
