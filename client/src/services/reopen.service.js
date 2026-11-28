import { REOPEN_REQUESTS_PAGE_LIMIT } from "@/constants";
import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

// TODO: confirm these paths against the final API contract.
export const REOPEN_ENDPOINTS = Object.freeze({
  BASE: "/self-assessment/reopen-requests",
  DECISION: (reopenRequestId) => `/self-assessment/reopen-requests/${reopenRequestId}/decision`,
});

export const listReopenRequests = async ({ reviewId, status, page, limit }) => {
  const params = { page, limit: REOPEN_REQUESTS_PAGE_LIMIT };

  if (limit) {
    params.limit = limit;
  }

  if (reviewId) {
    params.reviewId = reviewId;
  }

  if (status) {
    params.status = status;
  }

  const response = await apiClient.get(REOPEN_ENDPOINTS.BASE, { params });

  return getResponseData(response);
};

export const createReopenRequest = async ({ reviewId, reason }) => {
  const response = await apiClient.post(REOPEN_ENDPOINTS.BASE, { reviewId, reason });
  const { reopenRequest } = getResponseData(response);

  return reopenRequest;
};

export const decideReopenRequest = async (reopenRequestId, { decision, newDeadline }) => {
  const response = await apiClient.patch(REOPEN_ENDPOINTS.DECISION(reopenRequestId), { decision, newDeadline });
  const { reopenRequest } = getResponseData(response);

  return reopenRequest;
};
