import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

export const EMPLOYEE_ENDPOINTS = Object.freeze({
  BASE: "/cycle-org/employees",
});

export const listEmployees = async ({
  search,
  departmentId,
  role,
  isActive,
  page,
  limit,
}) => {
  const params = { page, limit };

  if (search) {
    params.search = search;
  }

  if (departmentId) {
    params.departmentId = departmentId;
  }

  if (role) {
    params.role = role;
  }

  if (isActive) {
    params.isActive = isActive;
  }

  const response = await apiClient.get(EMPLOYEE_ENDPOINTS.BASE, { params });

  return getResponseData(response);
};

export const listMyTeam = async ({ page, limit }) => {
  const response = await apiClient.get(`${EMPLOYEE_ENDPOINTS.BASE}/my-team`, {
    params: { page, limit },
  });

  return getResponseData(response);
};

export const createEmployee = async (data) => {
  const response = await apiClient.post(EMPLOYEE_ENDPOINTS.BASE, data);
  const { employee } = getResponseData(response);

  return employee;
};

export const updateEmployee = async (employeeId, data) => {
  const response = await apiClient.patch(
    `${EMPLOYEE_ENDPOINTS.BASE}/${employeeId}`,
    data,
  );
  const { employee } = getResponseData(response);

  return employee;
};

export const deactivateEmployee = async (employeeId) => {
  await apiClient.post(`${EMPLOYEE_ENDPOINTS.BASE}/${employeeId}/deactivate`);
};

export const reactivateEmployee = async (employeeId) => {
  await apiClient.post(`${EMPLOYEE_ENDPOINTS.BASE}/${employeeId}/reactivate`);
};
