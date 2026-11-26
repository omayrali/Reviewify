import { StatusCodes } from "http-status-codes";

import { REPORT_MESSAGES } from "../../../common/constants/index.js";
import { successRes } from "../../../common/utils/response.util.js";
import * as reportService from "./reports.service.js";

export const getCompletionReport = async (req, res) => {
  const data = await reportService.getCompletionReport({
    user: req.user,
    cycleId: req.query.cycleId,
  });

  successRes({ res, status: StatusCodes.OK, message: REPORT_MESSAGES.COMPLETION_FETCHED, data });
};

export const getLateReport = async (req, res) => {
  const data = await reportService.getLateReport({
    user: req.user,
    cycleId: req.query.cycleId,
    departmentId: req.query.departmentId,
    stage: req.query.stage,
  });

  successRes({ res, status: StatusCodes.OK, message: REPORT_MESSAGES.LATE_FETCHED, data });
};

export const getEmployeeHistory = async (req, res) => {
  const data = await reportService.getEmployeeHistory({
    user: req.user,
    employeeId: req.params.employeeId,
  });

  successRes({ res, status: StatusCodes.OK, message: REPORT_MESSAGES.HISTORY_FETCHED, data });
};
