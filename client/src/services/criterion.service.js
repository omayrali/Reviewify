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

export const createCriterion = async ({ name }) => {
  const response = await apiClient.post(CRITERION_ENDPOINTS.BASE, { name });
  const { criterion } = getResponseData(response);

  return criterion;
};

export const updateCriterion = async (criterionId, { name }) => {
  const response = await apiClient.patch(
    `${CRITERION_ENDPOINTS.BASE}/${criterionId}`,
    { name },
  );
  const { criterion } = getResponseData(response);

  return criterion;
};

export const deleteCriterion = async (criterionId) => {
  await apiClient.delete(`${CRITERION_ENDPOINTS.BASE}/${criterionId}`);
};
