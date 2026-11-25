import { StatusCodes } from "http-status-codes";

import { REOPEN_MESSAGES } from "../../../common/constants/index.js";
import { successRes } from "../../../common/utils/response.util.js";
import * as reopenService from "./reopen.service.js";

export const createReopenRequest = async (req, res) => {
  const reopenRequest = await reopenService.createReopenRequest({
    user: req.user,
    reviewId: req.body.reviewId,
    reason: req.body.reason,
  });

  successRes({ res, status: StatusCodes.CREATED, message: REOPEN_MESSAGES.CREATED, data: { reopenRequest } });
};

export const listReopenRequests = async (req, res) => {
  const reopenRequests = await reopenService.listReopenRequests({
    user: req.user,
    status: req.query.status,
    reviewId: req.query.reviewId,
    page: req.query.page,
    limit: req.query.limit,
  });

  successRes({ res, status: StatusCodes.OK, message: REOPEN_MESSAGES.LIST_FETCHED, data: reopenRequests });
};

export const decideReopenRequest = async (req, res) => {
  const reopenRequest = await reopenService.decideReopenRequest({
    user: req.user,
    reopenRequestId: req.params.reopenRequestId,
    decision: req.body.decision,
    newDeadline: req.body.newDeadline,
  });

  successRes({ res, status: StatusCodes.OK, message: REOPEN_MESSAGES.DECIDED, data: { reopenRequest } });
};
