import { ROLES } from "./role.constants.js";

export const ROUTES = Object.freeze({
  LOGIN: "/login",

  EMPLOYEE_HOME: "/employee",
  EMPLOYEE_SELF_ASSESSMENT: "/employee/self-assessment",
  EMPLOYEE_GOALS: "/employee/goals",
  EMPLOYEE_REOPEN_REQUESTS: "/employee/reopen-requests",
  EMPLOYEE_HISTORY: "/employee/history",
  EMPLOYEE_SETTINGS: "/employee/settings",

  MANAGER_HOME: "/manager",
  MANAGER_TEAM: "/manager/team",
  MANAGER_REVIEW: "/manager/reviews/:reviewId",
  MANAGER_REVIEW_GOALS: "/manager/reviews/:reviewId/goals",
  MANAGER_REOPEN_REQUESTS: "/manager/reopen-requests",
  MANAGER_REVIEWS: "/manager/reviews",
  MANAGER_SETTINGS: "/manager/settings",

  HR_HOME: "/hr",
  HR_CYCLES: "/hr/cycles",
  HR_DEPARTMENTS: "/hr/departments",
  HR_EMPLOYEES: "/hr/employees",
  HR_REPORTS: "/hr/reports",
  HR_SETTINGS: "/hr/settings",
});

export const managerReviewPath = (reviewId) => {
  return ROUTES.MANAGER_REVIEW.replace(":reviewId", reviewId);
};

export const managerReviewGoalsPath = (reviewId) => {
  return ROUTES.MANAGER_REVIEW_GOALS.replace(":reviewId", reviewId);
};

export const ROLE_HOME_ROUTES = Object.freeze({
  [ROLES.HR]: ROUTES.HR_HOME,
  [ROLES.MANAGER]: ROUTES.MANAGER_HOME,
  [ROLES.EMPLOYEE]: ROUTES.EMPLOYEE_HOME,
});

export const ROLE_SETTINGS_ROUTES = Object.freeze({
  [ROLES.HR]: ROUTES.HR_SETTINGS,
  [ROLES.MANAGER]: ROUTES.MANAGER_SETTINGS,
  [ROLES.EMPLOYEE]: ROUTES.EMPLOYEE_SETTINGS,
});
