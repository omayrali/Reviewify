import { StatusCodes } from "http-status-codes";

import { SELF_ASSESSMENT_MESSAGES } from "../../common/constants/index.js";
import { successRes } from "../../common/utils/response.util.js";
import * as selfAssessmentService from "./self-assessment.service.js";

export const getSelfAssessment = async (req, res) => {
  const selfAssessment = await selfAssessmentService.getSelfAssessment({
    user: req.user,
    reviewId: req.params.reviewId,
  });

  successRes({ res, status: StatusCodes.OK, message: SELF_ASSESSMENT_MESSAGES.FETCHED, data: { selfAssessment } });
};

export const saveDraft = async (req, res) => {
  const selfAssessment = await selfAssessmentService.saveDraft({
    user: req.user,
    reviewId: req.params.reviewId,
    achievements: req.body.achievements,
    challenges: req.body.challenges,
    ratings: req.body.ratings,
  });

  successRes({ res, status: StatusCodes.OK, message: SELF_ASSESSMENT_MESSAGES.DRAFT_SAVED, data: { selfAssessment } });
};

export const submitSelfAssessment = async (req, res) => {
  const result = await selfAssessmentService.submitSelfAssessment({
    user: req.user,
    reviewId: req.params.reviewId,
  });

  successRes({ res, status: StatusCodes.OK, message: SELF_ASSESSMENT_MESSAGES.SUBMITTED, data: result });
};
