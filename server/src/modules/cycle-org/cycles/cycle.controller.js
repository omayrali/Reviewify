import { StatusCodes } from "http-status-codes";

import { CYCLE_MESSAGES } from "../../../common/constants/index.js";
import { successRes } from "../../../common/utils/response.util.js";
import * as cycleService from "./cycle.service.js";

export const listCycles = async (req, res) => {
  const cycles = await cycleService.listCycles({
    user: req.user,
    status: req.query.status,
    search: req.query.search,
    page: req.query.page,
    limit: req.query.limit,
  });

  successRes({ res, status: StatusCodes.OK, message: CYCLE_MESSAGES.LIST_FETCHED, data: cycles });
};

export const getActiveCycle = async (req, res) => {
  const cycle = await cycleService.getActiveCycle({ user: req.user });

  successRes({ res, status: StatusCodes.OK, message: CYCLE_MESSAGES.FETCHED, data: { cycle } });
};

export const getCycle = async (req, res) => {
  const cycle = await cycleService.getCycle({
    user: req.user,
    cycleId: req.params.cycleId,
  });

  successRes({ res, status: StatusCodes.OK, message: CYCLE_MESSAGES.FETCHED, data: { cycle } });
};

export const createCycle = async (req, res) => {
  const cycle = await cycleService.createCycle({
    user: req.user,
    name: req.body.name,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    selfAssessmentDeadline: req.body.selfAssessmentDeadline,
    managerReviewDeadline: req.body.managerReviewDeadline,
    departmentIds: req.body.departmentIds,
    criterionIds: req.body.criterionIds,
  });

  successRes({ res, status: StatusCodes.CREATED, message: CYCLE_MESSAGES.CREATED, data: { cycle } });
};

export const updateCycle = async (req, res) => {
  const cycle = await cycleService.updateCycle({
    user: req.user,
    cycleId: req.params.cycleId,
    name: req.body.name,
    startDate: req.body.startDate,
    endDate: req.body.endDate,
    selfAssessmentDeadline: req.body.selfAssessmentDeadline,
    managerReviewDeadline: req.body.managerReviewDeadline,
    departmentIds: req.body.departmentIds,
    criterionIds: req.body.criterionIds,
  });

  successRes({ res, status: StatusCodes.OK, message: CYCLE_MESSAGES.UPDATED, data: { cycle } });
};

export const extendDeadlines = async (req, res) => {
  const cycle = await cycleService.extendDeadlines({
    user: req.user,
    cycleId: req.params.cycleId,
    selfAssessmentDeadline: req.body.selfAssessmentDeadline,
    managerReviewDeadline: req.body.managerReviewDeadline,
    endDate: req.body.endDate,
  });

  successRes({ res, status: StatusCodes.OK, message: CYCLE_MESSAGES.DEADLINES_EXTENDED, data: { cycle } });
};

export const deleteCycle = async (req, res) => {
  await cycleService.deleteCycle({
    user: req.user,
    cycleId: req.params.cycleId,
  });

  successRes({ res, status: StatusCodes.OK, message: CYCLE_MESSAGES.DELETED });
};

export const activateCycle = async (req, res) => {
  const result = await cycleService.activateCycle({
    cycleId: req.params.cycleId,
    actorId: req.user.id,
  });

  successRes({ res, status: StatusCodes.OK, message: CYCLE_MESSAGES.ACTIVATED, data: result });
};

export const closeCycle = async (req, res) => {
  const result = await cycleService.closeCycle({
    cycleId: req.params.cycleId,
    actorId: req.user.id,
  });

  successRes({ res, status: StatusCodes.OK, message: CYCLE_MESSAGES.CLOSED, data: result });
};
