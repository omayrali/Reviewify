
import { successRes } from "../../../common/utils/response.util.js";
import * as reportService from "./reports.service.js";

export const getCompletionReport = async (req, res) => {
  const data = await reportService.getCompletionReport({
    user: req.user,
    cycleId: req.query.cycleId,
  });

  return successRes(res, data);
};

export const getLateReport = async (req, res) => {
  const data = await reportService.getLateReport({
    user: req.user,
    cycleId: req.query.cycleId,
    departmentId: req.query.departmentId,
    stage: req.query.stage,
  });

  return successRes(res, data);
};

export const getEmployeeHistory = async (req, res) => {
  const data = await reportService.getEmployeeHistory({
    user: req.user,
    employeeId: req.params.employeeId,
  });

  return successRes(res, data);
};
