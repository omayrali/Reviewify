import { StatusCodes } from "http-status-codes";

import { DEPARTMENT_MESSAGES } from "../../../common/constants/index.js";
import { successRes } from "../../../common/utils/response.util.js";
import * as departmentService from "./department.service.js";

export const listDepartments = async (req, res) => {
  const departments = await departmentService.listDepartments({
    user: req.user,
    search: req.query.search,
    page: req.query.page,
    limit: req.query.limit,
  });

  successRes({ res, status: StatusCodes.OK, message: DEPARTMENT_MESSAGES.LIST_FETCHED, data: departments });
};

export const getDepartment = async (req, res) => {
  const department = await departmentService.getDepartment({
    user: req.user,
    departmentId: req.params.departmentId,
  });

  successRes({ res, status: StatusCodes.OK, message: DEPARTMENT_MESSAGES.FETCHED, data: { department } });
};

export const createDepartment = async (req, res) => {
  const department = await departmentService.createDepartment({
    user: req.user,
    name: req.body.name,
  });

  successRes({ res, status: StatusCodes.CREATED, message: DEPARTMENT_MESSAGES.CREATED, data: { department } });
};

export const updateDepartment = async (req, res) => {
  const department = await departmentService.updateDepartment({
    user: req.user,
    departmentId: req.params.departmentId,
    name: req.body.name,
  });

  successRes({ res, status: StatusCodes.OK, message: DEPARTMENT_MESSAGES.UPDATED, data: { department } });
};

export const deleteDepartment = async (req, res) => {
  await departmentService.deleteDepartment({
    user: req.user,
    departmentId: req.params.departmentId,
  });

  successRes({ res, status: StatusCodes.OK, message: DEPARTMENT_MESSAGES.DELETED });
};
