import { REOPEN_REQUESTS_PAGE_LIMIT } from "@/constants";
import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

// TODO: confirm these paths against the final API contract.
export const REOPEN_ENDPOINTS = Object.freeze({
  BASE: "/self-assessment/reopen-requests",
});

export const listReopenRequests = async ({ reviewId }) => {
  const response = await apiClient.get(REOPEN_ENDPOINTS.BASE, {
    params: { reviewId, limit: REOPEN_REQUESTS_PAGE_LIMIT },
  });
  const { items } = getResponseData(response);

  return items;
};

export const createReopenRequest = async ({ reviewId, reason }) => {
  const response = await apiClient.post(REOPEN_ENDPOINTS.BASE, { reviewId, reason });
  const { reopenRequest } = getResponseData(response);

  return reopenRequest;
};
