import { StatusCodes } from "http-status-codes";

import { EMPLOYEE_MESSAGES } from "../../../common/constants/index.js";
import { successRes } from "../../../common/utils/response.util.js";
import * as employeeService from "./employee.service.js";

export const listEmployees = async (req, res) => {
  const employees = await employeeService.listEmployees({
    user: req.user,
    search: req.query.search,
    departmentId: req.query.departmentId,
    role: req.query.role,
    managerId: req.query.managerId,
    isActive: req.query.isActive,
    page: req.query.page,
    limit: req.query.limit,
  });

  successRes({ res, status: StatusCodes.OK, message: EMPLOYEE_MESSAGES.LIST_FETCHED, data: employees });
};

export const listMyTeam = async (req, res) => {
  const team = await employeeService.listMyTeam({
    user: req.user,
    page: req.query.page,
    limit: req.query.limit,
  });

  successRes({ res, status: StatusCodes.OK, message: EMPLOYEE_MESSAGES.TEAM_FETCHED, data: team });
};

export const getEmployee = async (req, res) => {
  const employee = await employeeService.getEmployee({
    user: req.user,
    employeeId: req.params.employeeId,
  });

  successRes({ res, status: StatusCodes.OK, message: EMPLOYEE_MESSAGES.FETCHED, data: { employee } });
};

export const createEmployee = async (req, res) => {
  const employee = await employeeService.createEmployee({
    user: req.user,
    fullName: req.body.fullName,
    email: req.body.email,
    password: req.body.password,
    role: req.body.role,
    departmentId: req.body.departmentId,
    managerId: req.body.managerId,
  });

  successRes({ res, status: StatusCodes.CREATED, message: EMPLOYEE_MESSAGES.CREATED, data: { employee } });
};

export const updateEmployee = async (req, res) => {
  const employee = await employeeService.updateEmployee({
    user: req.user,
    employeeId: req.params.employeeId,
    fullName: req.body.fullName,
    email: req.body.email,
    role: req.body.role,
    departmentId: req.body.departmentId,
    managerId: req.body.managerId,
  });

  successRes({ res, status: StatusCodes.OK, message: EMPLOYEE_MESSAGES.UPDATED, data: { employee } });
};

export const deactivateEmployee = async (req, res) => {
  await employeeService.deactivateEmployee({
    user: req.user,
    employeeId: req.params.employeeId,
  });

  successRes({ res, status: StatusCodes.OK, message: EMPLOYEE_MESSAGES.DEACTIVATED });
};

export const reactivateEmployee = async (req, res) => {
  const employee = await employeeService.reactivateEmployee({
    user: req.user,
    employeeId: req.params.employeeId,
  });

  successRes({ res, status: StatusCodes.OK, message: EMPLOYEE_MESSAGES.REACTIVATED, data: { employee } });
};
