import { ROLES } from "./role.constants.js";

export const ROUTES = Object.freeze({
  LOGIN: "/login",

  EMPLOYEE_HOME: "/employee",
  EMPLOYEE_SELF_ASSESSMENT: "/employee/self-assessment",
  EMPLOYEE_GOALS: "/employee/goals",
  EMPLOYEE_REOPEN_REQUESTS: "/employee/reopen-requests",
  EMPLOYEE_HISTORY: "/employee/history",

  MANAGER_HOME: "/manager",
  MANAGER_GOAL_VERIFICATION: "/manager/goals",
  MANAGER_REOPEN_REQUESTS: "/manager/reopen-requests",
  MANAGER_REVIEWS: "/manager/reviews",

  HR_HOME: "/hr",
  HR_CYCLES: "/hr/cycles",
  HR_DEPARTMENTS: "/hr/departments",
  HR_EMPLOYEES: "/hr/employees",
  HR_REPORTS: "/hr/reports",
});

export const ROLE_HOME_ROUTES = Object.freeze({
  [ROLES.HR]: ROUTES.HR_HOME,
  [ROLES.MANAGER]: ROUTES.MANAGER_HOME,
  [ROLES.EMPLOYEE]: ROUTES.EMPLOYEE_HOME,
});
