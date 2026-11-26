import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

// TODO: confirm these paths against the final API contract.
export const SELF_ASSESSMENT_ENDPOINTS = Object.freeze({
  CURRENT: "/self-assessment/current",
  BY_REVIEW: (reviewId) => `/self-assessment/${reviewId}`,
  SUBMIT: (reviewId) => `/self-assessment/${reviewId}/submit`,
});

export const getCurrentSelfAssessment = async () => {
  const response = await apiClient.get(SELF_ASSESSMENT_ENDPOINTS.CURRENT);
  const { selfAssessment } = getResponseData(response);

  return selfAssessment;
};

export const saveSelfAssessmentDraft = async (reviewId, { achievements, challenges, ratings }) => {
  const response = await apiClient.put(SELF_ASSESSMENT_ENDPOINTS.BY_REVIEW(reviewId), {
    achievements,
    challenges,
    ratings,
  });
  const { selfAssessment } = getResponseData(response);

  return selfAssessment;
};

export const submitSelfAssessment = async (reviewId) => {
  const response = await apiClient.post(SELF_ASSESSMENT_ENDPOINTS.SUBMIT(reviewId));

  return getResponseData(response);
};
