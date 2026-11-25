import { successRes } from "../../../common/utils/response.util.js";
import * as managerReviewService from "./manager-review.service.js";

export const getPendingReviews = async (req, res) => {
  const data = await managerReviewService.getPendingReviews({
    user: req.user,
    cycleId: req.query.cycleId,
  });
  return successRes(res, data);
};

export const getReviewDetails = async (req, res) => {
  const data = await managerReviewService.getReviewDetails({
    user: req.user,
    reviewId: req.params.reviewId,
  });
  return successRes(res, data);
};

export const submitReview = async (req, res) => {
  const data = await managerReviewService.submitReview({
    user: req.user,
    reviewId: req.params.reviewId,
    ratings: req.body.ratings,
    overallRating: req.body.overallRating,
    comments: req.body.comments,
  });
  return successRes(res, data, 201);
};