import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

// TODO: confirm these paths against the final API contract.
export const CYCLE_ENDPOINTS = Object.freeze({
  ACTIVE: "/cycle-org/cycles/active",
});

export const getActiveCycle = async () => {
  const response = await apiClient.get(CYCLE_ENDPOINTS.ACTIVE);
  const { cycle } = getResponseData(response);

  return cycle;
};
