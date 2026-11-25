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
