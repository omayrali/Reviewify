import { StatusCodes } from "http-status-codes";

import { CRITERION_MESSAGES } from "../../../common/constants/index.js";
import { successRes } from "../../../common/utils/response.util.js";
import * as criterionService from "./criterion.service.js";

export const listCriteria = async (req, res) => {
  const criteria = await criterionService.listCriteria({
    user: req.user,
    search: req.query.search,
    page: req.query.page,
    limit: req.query.limit,
  });

  successRes({ res, status: StatusCodes.OK, message: CRITERION_MESSAGES.LIST_FETCHED, data: criteria });
};

export const createCriterion = async (req, res) => {
  const criterion = await criterionService.createCriterion({
    user: req.user,
    name: req.body.name,
  });

  successRes({ res, status: StatusCodes.CREATED, message: CRITERION_MESSAGES.CREATED, data: { criterion } });
};

export const updateCriterion = async (req, res) => {
  const criterion = await criterionService.updateCriterion({
    user: req.user,
    criterionId: req.params.criterionId,
    name: req.body.name,
  });

  successRes({ res, status: StatusCodes.OK, message: CRITERION_MESSAGES.UPDATED, data: { criterion } });
};

export const deleteCriterion = async (req, res) => {
  await criterionService.deleteCriterion({
    user: req.user,
    criterionId: req.params.criterionId,
  });

  successRes({ res, status: StatusCodes.OK, message: CRITERION_MESSAGES.DELETED });
};
