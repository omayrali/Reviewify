import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

export const CRITERION_ENDPOINTS = Object.freeze({
  BASE: "/cycle-org/criteria",
});

export const listCriteria = async ({ page, limit }) => {
  const response = await apiClient.get(CRITERION_ENDPOINTS.BASE, {
    params: { page, limit },
  });

  return getResponseData(response);
};
