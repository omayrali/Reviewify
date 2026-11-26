import { EVIDENCE_FIELD_NAME } from "@/constants";
import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

// TODO: confirm these paths against the final API contract.
export const SELF_ASSESSMENT_ENDPOINTS = Object.freeze({
  CURRENT: "/self-assessment/current",
  BY_REVIEW: (reviewId) => `/self-assessment/${reviewId}`,
  SUBMIT: (reviewId) => `/self-assessment/${reviewId}/submit`,
  EVIDENCE: (reviewId) => `/self-assessment/${reviewId}/evidence`,
  EVIDENCE_FILE: (reviewId, fileId) => `/self-assessment/${reviewId}/evidence/${fileId}`,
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

export const uploadEvidenceFiles = async (reviewId, files, onProgress) => {
  const formData = new FormData();

  for (const file of files) {
    formData.append(EVIDENCE_FIELD_NAME, file);
  }

  const response = await apiClient.post(SELF_ASSESSMENT_ENDPOINTS.EVIDENCE(reviewId), formData, {
    onUploadProgress: (event) => {
      if (event.total) {
        onProgress(event.loaded / event.total);
      }
    },
  });
  const { evidenceFiles } = getResponseData(response);

  return evidenceFiles;
};

export const getEvidenceLink = async (reviewId, fileId) => {
  const response = await apiClient.get(SELF_ASSESSMENT_ENDPOINTS.EVIDENCE_FILE(reviewId, fileId));
  const { url } = getResponseData(response);

  return url;
};

export const deleteEvidenceFile = async (reviewId, fileId) => {
  await apiClient.delete(SELF_ASSESSMENT_ENDPOINTS.EVIDENCE_FILE(reviewId, fileId));
};
