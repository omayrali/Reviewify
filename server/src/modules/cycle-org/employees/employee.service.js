import {
  ACTIVITY_ACTIONS,
  ACTIVITY_MESSAGES,
  ACTIVITY_TARGETS,
  DEPARTMENT_MESSAGES,
  EMPLOYEE_MESSAGES,
  ROLES,
} from "../../../common/constants/index.js";
import { prisma } from "../../../common/database/prisma.js";
import { emitEvent, EVENTS } from "../../../common/events/index.js";
import { securityService } from "../../../common/services/security.service.js";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../../common/utils/errorHandler.util.js";
import { activityLogger } from "../../../common/utils/logger.util.js";
import {
  buildPage,
  getPaginationArgs,
} from "../../../common/utils/pagination.util.js";
import { syncActiveCycleReview } from "../reviews/review-sync.service.js";

const employeeFields = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  isActive: true,
  department: { select: { id: true, name: true } },
  manager: { select: { id: true, fullName: true } },
};

const findEmployee = async (employeeId) => {
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
  });

  if (!employee) {
    throw new NotFoundException(EMPLOYEE_MESSAGES.NOT_FOUND);
  }

  return employee;
};

const countActiveReports = (managerId) => {
  return prisma.employee.count({ where: { managerId, isActive: true } });
};

const assertEmailAvailable = async (email, employeeId) => {
  const existing = await prisma.employee.findUnique({ where: { email } });

  if (existing && existing.id !== employeeId) {
    throw new ConflictException(EMPLOYEE_MESSAGES.EMAIL_TAKEN);
  }
};

const assertDepartmentExists = async (departmentId) => {
  const department = await prisma.department.findUnique({
    where: { id: departmentId },
  });

  if (!department) {
    throw new BadRequestException(DEPARTMENT_MESSAGES.NOT_FOUND);
  }
};

const assertValidManager = async (managerId) => {
  const manager = await prisma.employee.findUnique({
    where: { id: managerId },
  });

  if (!manager || !manager.isActive || manager.role !== ROLES.MANAGER) {
    throw new BadRequestException(EMPLOYEE_MESSAGES.INVALID_MANAGER);
  }
};

const assertNoManagerLoop = async (employeeId, managerId) => {
  let currentId = managerId;

  while (currentId) {
    if (currentId === employeeId) {
      throw new BadRequestException(EMPLOYEE_MESSAGES.MANAGER_LOOP);
    }

    const current = await prisma.employee.findUnique({
      where: { id: currentId },
    });
    currentId = current.managerId;
  }
};

export const listEmployees = async ({
  search,
  departmentId,
  role,
  managerId,
  isActive,
  page,
  limit,
}) => {
  const where = { departmentId, role, managerId, isActive };

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.employee.findMany({
      where,
      select: employeeFields,
      orderBy: [{ fullName: "asc" }, { id: "asc" }],
      ...getPaginationArgs({ page, limit }),
    }),
    prisma.employee.count({ where }),
  ]);

  return buildPage({ items, total, page, limit });
};

export const listMyTeam = async ({ user, page, limit }) => {
  const where = { managerId: user.id, isActive: true };

  const [items, total] = await prisma.$transaction([
    prisma.employee.findMany({
      where,
      select: employeeFields,
      orderBy: [{ fullName: "asc" }, { id: "asc" }],
      ...getPaginationArgs({ page, limit }),
    }),
    prisma.employee.count({ where }),
  ]);

  return buildPage({ items, total, page, limit });
};

export const getEmployee = async ({ employeeId }) => {
  await findEmployee(employeeId);

  return prisma.employee.findUnique({
    where: { id: employeeId },
    select: {
      ...employeeFields,
      reports: {
        select: { id: true, fullName: true },
        orderBy: [{ fullName: "asc" }, { id: "asc" }],
      },
    },
  });
};

export const createEmployee = async ({
  user,
  fullName,
  email,
  password,
  role,
  departmentId,
  managerId,
}) => {
  await assertEmailAvailable(email);

  if (departmentId) {
    await assertDepartmentExists(departmentId);
  }

  if (managerId) {
    if (role === ROLES.HR) {
      throw new BadRequestException(EMPLOYEE_MESSAGES.HR_CANNOT_BE_MANAGED);
    }

    await assertValidManager(managerId);
  }

  const passwordHash = await securityService.hash(password);

  const employee = await prisma.employee.create({
    data: { fullName, email, passwordHash, role, departmentId, managerId },
    select: employeeFields,
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.EMPLOYEE_CREATED,
    targetType: ACTIVITY_TARGETS.EMPLOYEE,
    targetId: employee.id,
    message: ACTIVITY_MESSAGES.EMPLOYEE_CREATED,
  });

  await emitEvent(EVENTS.ACCOUNT_CREATED, {
    employeeId: employee.id,
    email: employee.email,
    fullName: employee.fullName,
    password,
  });

  await syncActiveCycleReview({ employeeId: employee.id, actorId: user.id });

  return employee;
};

export const updateEmployee = async ({
  user,
  employeeId,
  fullName,
  email,
  role,
  departmentId,
  managerId,
}) => {
  const currentEmployee = await findEmployee(employeeId);
  const finalRole = role ?? currentEmployee.role;

  if (email) {
    await assertEmailAvailable(email, employeeId);
  }

  if (departmentId) {
    await assertDepartmentExists(departmentId);
  }

  if (managerId) {
    if (finalRole === ROLES.HR) {
      throw new BadRequestException(EMPLOYEE_MESSAGES.HR_CANNOT_BE_MANAGED);
    }

    await assertValidManager(managerId);
    await assertNoManagerLoop(employeeId, managerId);
  }

  if (
    role &&
    role !== ROLES.MANAGER &&
    (await countActiveReports(employeeId)) > 0
  ) {
    throw new ConflictException(EMPLOYEE_MESSAGES.ROLE_HAS_REPORTS);
  }

  const data = { fullName, email, role, departmentId, managerId };

  if (finalRole === ROLES.HR) {
    data.managerId = null;
  }

  const employee = await prisma.employee.update({
    where: { id: employeeId },
    data,
    select: employeeFields,
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.EMPLOYEE_UPDATED,
    targetType: ACTIVITY_TARGETS.EMPLOYEE,
    targetId: employeeId,
    message: ACTIVITY_MESSAGES.EMPLOYEE_UPDATED,
  });

  await syncActiveCycleReview({ employeeId, actorId: user.id });

  return employee;
};

export const deactivateEmployee = async ({ user, employeeId }) => {
  const employee = await findEmployee(employeeId);

  if (!employee.isActive) {
    throw new ConflictException(EMPLOYEE_MESSAGES.ALREADY_INACTIVE);
  }

  if ((await countActiveReports(employeeId)) > 0) {
    throw new ConflictException(EMPLOYEE_MESSAGES.HAS_REPORTS);
  }

  await prisma.$transaction([
    prisma.employee.update({
      where: { id: employeeId },
      data: { isActive: false },
    }),
    prisma.session.updateMany({
      where: { employeeId, revoked: false },
      data: { revoked: true },
    }),
  ]);

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.EMPLOYEE_DEACTIVATED,
    targetType: ACTIVITY_TARGETS.EMPLOYEE,
    targetId: employeeId,
    message: ACTIVITY_MESSAGES.EMPLOYEE_DEACTIVATED,
  });

  await emitEvent(EVENTS.ACCOUNT_DEACTIVATED, {
    employeeId: employee.id,
    email: employee.email,
    fullName: employee.fullName,
  });
};

export const reactivateEmployee = async ({ user, employeeId }) => {
  const employee = await findEmployee(employeeId);

  if (employee.isActive) {
    throw new ConflictException(EMPLOYEE_MESSAGES.ALREADY_ACTIVE);
  }

  await prisma.employee.update({
    where: { id: employeeId },
    data: { isActive: true },
  });

  await activityLogger({
    actor: user.id,
    action: ACTIVITY_ACTIONS.EMPLOYEE_REACTIVATED,
    targetType: ACTIVITY_TARGETS.EMPLOYEE,
    targetId: employeeId,
    message: ACTIVITY_MESSAGES.EMPLOYEE_REACTIVATED,
  });

  await syncActiveCycleReview({ employeeId, actorId: user.id });

  await emitEvent(EVENTS.ACCOUNT_REACTIVATED, {
    employeeId: employee.id,
    email: employee.email,
    fullName: employee.fullName,
  });

  return getEmployee({ employeeId });
};
