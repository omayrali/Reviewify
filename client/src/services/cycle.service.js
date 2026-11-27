import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

// TODO: confirm these paths against the final API contract.
export const CYCLE_ENDPOINTS = Object.freeze({
  ACTIVE: "/cycle-org/cycles/active",
  BASE: "/cycle-org/cycles",
});

export const getActiveCycle = async () => {
  const response = await apiClient.get(CYCLE_ENDPOINTS.ACTIVE);
  const { cycle } = getResponseData(response);

  return cycle;
};

export const listCycles = async ({ status, page, limit }) => {
  const response = await apiClient.get(CYCLE_ENDPOINTS.BASE, {
    params: { status: status || undefined, page, limit },
  });

  return getResponseData(response);
};

export const getCycle = async (cycleId) => {
  const response = await apiClient.get(`${CYCLE_ENDPOINTS.BASE}/${cycleId}`);
  const { cycle } = getResponseData(response);

  return cycle;
};

export const createCycle = async (data) => {
  const response = await apiClient.post(CYCLE_ENDPOINTS.BASE, data);
  const { cycle } = getResponseData(response);

  return cycle;
};

export const updateCycle = async (cycleId, data) => {
  const response = await apiClient.patch(
    `${CYCLE_ENDPOINTS.BASE}/${cycleId}`,
    data,
  );
  const { cycle } = getResponseData(response);

  return cycle;
};

export const deleteCycle = async (cycleId) => {
  await apiClient.delete(`${CYCLE_ENDPOINTS.BASE}/${cycleId}`);
};

export const activateCycle = async (cycleId) => {
  const response = await apiClient.post(
    `${CYCLE_ENDPOINTS.BASE}/${cycleId}/activate`,
  );

  return getResponseData(response);
};

export const closeCycle = async (cycleId) => {
  const response = await apiClient.post(
    `${CYCLE_ENDPOINTS.BASE}/${cycleId}/close`,
  );

  return getResponseData(response);
};

export const extendDeadlines = async (cycleId, data) => {
  const response = await apiClient.patch(
    `${CYCLE_ENDPOINTS.BASE}/${cycleId}/deadlines`,
    data,
  );
  const { cycle } = getResponseData(response);

  return cycle;
};
