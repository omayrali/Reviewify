import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

export const DEPARTMENT_ENDPOINTS = Object.freeze({
  BASE: "/cycle-org/departments",
});

export const listDepartments = async ({ search, page, limit }) => {
  const response = await apiClient.get(DEPARTMENT_ENDPOINTS.BASE, {
    params: { search, page, limit },
  });

  return getResponseData(response);
};

export const createDepartment = async ({ name }) => {
  const response = await apiClient.post(DEPARTMENT_ENDPOINTS.BASE, { name });
  const { department } = getResponseData(response);

  return department;
};

export const updateDepartment = async (departmentId, { name }) => {
  const response = await apiClient.patch(`${DEPARTMENT_ENDPOINTS.BASE}/${departmentId}`, { name });
  const { department } = getResponseData(response);

  return department;
};

export const deleteDepartment = async (departmentId) => {
  await apiClient.delete(`${DEPARTMENT_ENDPOINTS.BASE}/${departmentId}`);
};
