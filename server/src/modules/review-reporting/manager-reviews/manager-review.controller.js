import { StatusCodes } from "http-status-codes";

import { MANAGER_REVIEW_MESSAGES } from "../../../common/constants/index.js";
import { successRes } from "../../../common/utils/response.util.js";
import * as managerReviewService from "./manager-review.service.js";

export const getPendingReviews = async (req, res) => {
  const data = await managerReviewService.getPendingReviews({
    user: req.user,
    cycleId: req.query.cycleId,
  });

  successRes({ res, status: StatusCodes.OK, message: MANAGER_REVIEW_MESSAGES.PENDING_FETCHED, data });
};

export const getReviewDetails = async (req, res) => {
  const data = await managerReviewService.getReviewDetails({
    user: req.user,
    reviewId: req.params.reviewId,
  });

  successRes({ res, status: StatusCodes.OK, message: MANAGER_REVIEW_MESSAGES.DETAILS_FETCHED, data });
};

export const submitReview = async (req, res) => {
  const data = await managerReviewService.submitReview({
    user: req.user,
    reviewId: req.params.reviewId,
    ratings: req.body.ratings,
    overallRating: req.body.overallRating,
    comments: req.body.comments,
  });

  successRes({ res, status: StatusCodes.CREATED, message: MANAGER_REVIEW_MESSAGES.SUBMITTED, data });
};
