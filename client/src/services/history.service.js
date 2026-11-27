import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

export const HISTORY_ENDPOINTS = Object.freeze({
  EMPLOYEE: (employeeId) => `/review-reporting/reports/history/${employeeId}`,
});

export const getEmployeeHistory = async (employeeId) => {
  const response = await apiClient.get(HISTORY_ENDPOINTS.EMPLOYEE(employeeId));

  return getResponseData(response);
};
