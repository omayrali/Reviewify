import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

export const REVIEW_REPORTING_ENDPOINTS = Object.freeze({
  PENDING_REVIEWS: "/review-reporting/manager-reviews/pending",
  REVIEW_DETAILS: (reviewId) => `/review-reporting/manager-reviews/${reviewId}`,
  COMPLETION_REPORT: "/review-reporting/reports/completion",
  LATE_REPORT: "/review-reporting/reports/late",
});

export const getPendingReviews = async (cycleId) => {
  const response = await apiClient.get(REVIEW_REPORTING_ENDPOINTS.PENDING_REVIEWS, {
    params: { cycleId },
  });

  return getResponseData(response);
};

export const getReviewDetails = async (reviewId) => {
  const response = await apiClient.get(REVIEW_REPORTING_ENDPOINTS.REVIEW_DETAILS(reviewId));

  return getResponseData(response);
};

export const submitManagerReview = async (reviewId, { ratings, overallRating, comments }) => {
  const response = await apiClient.post(REVIEW_REPORTING_ENDPOINTS.REVIEW_DETAILS(reviewId), {
    ratings,
    overallRating,
    comments,
  });

  return getResponseData(response);
};

export const getCompletionReport = async (cycleId) => {
  const response = await apiClient.get(REVIEW_REPORTING_ENDPOINTS.COMPLETION_REPORT, {
    params: { cycleId },
  });

  return getResponseData(response);
};

export const getLateReport = async ({ cycleId, departmentId, stage }) => {
  const response = await apiClient.get(REVIEW_REPORTING_ENDPOINTS.LATE_REPORT, {
    params: { cycleId, departmentId, stage },
  });

  return getResponseData(response);
};
