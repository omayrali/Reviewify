import { getResponseData } from "@/utils/api.util";
import { apiClient } from "@/utils/axios.util";

// TODO: confirm with Omar Samir. The endpoint currently allows only HR and MANAGER, so employees need access to their own id.
export const HISTORY_ENDPOINTS = Object.freeze({
  EMPLOYEE: (employeeId) => `/review-reporting/reports/history/${employeeId}`,
});

export const getEmployeeHistory = async (employeeId) => {
  const response = await apiClient.get(HISTORY_ENDPOINTS.EMPLOYEE(employeeId));

  return getResponseData(response);
};
