import {
  ACTIVITY_ACTIONS,
  ACTIVITY_MESSAGES,
  ACTIVITY_TARGETS,
  DEPARTMENT_MESSAGES,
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

const findDepartment = async (departmentId) => {
  const department = await prisma.department.findUnique({
    where: { id: departmentId },
  });

  if (!department) {
    throw new NotFoundException(DEPARTMENT_MESSAGES.NOT_FOUND);
  }

  return department;
};

const assertNameAvailable = async (name, departmentId) => {
  const existing = await prisma.department.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (existing && existing.id !== departmentId) {
    throw new ConflictException(DEPARTMENT_MESSAGES.NAME_TAKEN);
  }
};

export const listDepartments = async ({ search, page, limit }) => {
  const where = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};

  const [departments, total] = await prisma.$transaction([
    prisma.department.findMany({
      where,
      include: {
        _count: { select: { employees: { where: { isActive: true } } } },
      },
      orderBy: { name: "asc" },
      ...getPaginationArgs({ page, limit }),
    }),
    prisma.department.count({ where }),
  ]);

  const items = departments.map((department) => ({
    id: department.id,
    name: department.name,
    employeeCount: department._count.employees,
  }));

  return buildPage({ items, total, page, limit });
};

export const getDepartment = async ({ departmentId }) => {
  await findDepartment(departmentId);

  return prisma.department.findUnique({
    where: { id: departmentId },
    include: {
      employees: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          isActive: true,
        },
        orderBy: { fullName: "asc" },
      },
    },
  });
};

export const createDepartment = async ({ user, name }) => {
  await assertNameAvailable(name);

  const department = await prisma.department.create({ data: { name } });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.DEPARTMENT_CREATED,
    targetType: ACTIVITY_TARGETS.DEPARTMENT,
    targetId: department.id,
    message: ACTIVITY_MESSAGES.DEPARTMENT_CREATED,
  });

  return department;
};

export const updateDepartment = async ({ user, departmentId, name }) => {
  await findDepartment(departmentId);
  await assertNameAvailable(name, departmentId);

  const department = await prisma.department.update({
    where: { id: departmentId },
    data: { name },
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.DEPARTMENT_UPDATED,
    targetType: ACTIVITY_TARGETS.DEPARTMENT,
    targetId: departmentId,
    message: ACTIVITY_MESSAGES.DEPARTMENT_UPDATED,
  });

  return department;
};

export const deleteDepartment = async ({ user, departmentId }) => {
  await findDepartment(departmentId);

  const employeeCount = await prisma.employee.count({
    where: { departmentId },
  });

  if (employeeCount > 0) {
    throw new ConflictException(DEPARTMENT_MESSAGES.HAS_EMPLOYEES);
  }

  const cycleCount = await prisma.cycleDepartment.count({
    where: { departmentId },
  });

  if (cycleCount > 0) {
    throw new ConflictException(DEPARTMENT_MESSAGES.USED_IN_CYCLE);
  }

  await prisma.department.delete({ where: { id: departmentId } });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.DEPARTMENT_DELETED,
    targetType: ACTIVITY_TARGETS.DEPARTMENT,
    targetId: departmentId,
    message: ACTIVITY_MESSAGES.DEPARTMENT_DELETED,
  });
};
