import { createBrowserRouter, createHashRouter, Navigate } from "react-router-dom";

import { ROLES, ROUTES } from "@/constants";
import AppShell from "@/layouts/AppShell";
import LoginPage from "@/pages/auth/LoginPage";
import EmployeeDashboardPage from "@/pages/employee/EmployeeDashboardPage";
import EmployeeReopenRequestsPage from "@/pages/employee/EmployeeReopenRequestsPage";
import GoalsPage from "@/pages/employee/GoalsPage";
import ReviewHistoryPage from "@/pages/employee/ReviewHistoryPage";
import SelfAssessmentPage from "@/pages/employee/SelfAssessmentPage";
import DepartmentsPage from "@/pages/hr/DepartmentsPage";
import EmployeesPage from "@/pages/hr/EmployeesPage";
import HrDashboardPage from "@/pages/hr/HrDashboardPage";
import ReportsPage from "@/pages/hr/ReportsPage";
import ReviewCyclesPage from "@/pages/hr/ReviewCyclesPage";
import ManagerDashboardPage from "@/pages/manager/ManagerDashboardPage";
import ManagerGoalsPage from "@/pages/manager/ManagerGoalsPage";
import ManagerReopenRequestsPage from "@/pages/manager/ManagerReopenRequestsPage";
import ManagerReviewPage from "@/pages/manager/ManagerReviewPage";
import ManagerReviewsPage from "@/pages/manager/ManagerReviewsPage";
import TeamPage from "@/pages/manager/TeamPage";
import SettingsPage from "@/pages/settings/SettingsPage";

import { GuestRoute, HomeRedirect, RequireAuth } from "./guards";

const roleArea = (roles, pages) => ({
  element: <RequireAuth roles={roles} />,
  children: [{ element: <AppShell />, children: pages }],
});

const employeePages = [
  { path: ROUTES.EMPLOYEE_HOME, element: <EmployeeDashboardPage /> },
  { path: ROUTES.EMPLOYEE_HISTORY, element: <ReviewHistoryPage /> },
  { path: ROUTES.EMPLOYEE_SETTINGS, element: <SettingsPage /> },
];

const ownReviewPages = [
  { path: ROUTES.EMPLOYEE_SELF_ASSESSMENT, element: <SelfAssessmentPage /> },
  { path: ROUTES.EMPLOYEE_GOALS, element: <GoalsPage /> },
  { path: ROUTES.EMPLOYEE_REOPEN_REQUESTS, element: <EmployeeReopenRequestsPage /> },
];

const managerPages = [
  { path: ROUTES.MANAGER_HOME, element: <ManagerDashboardPage /> },
  { path: ROUTES.MANAGER_TEAM, element: <TeamPage /> },
  { path: ROUTES.MANAGER_REVIEW, element: <ManagerReviewPage /> },
  { path: ROUTES.MANAGER_REVIEW_GOALS, element: <ManagerGoalsPage /> },
  { path: ROUTES.MANAGER_REOPEN_REQUESTS, element: <ManagerReopenRequestsPage /> },
  { path: ROUTES.MANAGER_REVIEWS, element: <ManagerReviewsPage /> },
  { path: ROUTES.MANAGER_SETTINGS, element: <SettingsPage /> },
];

const hrPages = [
  { path: ROUTES.HR_HOME, element: <HrDashboardPage /> },
  { path: ROUTES.HR_CYCLES, element: <ReviewCyclesPage /> },
  { path: ROUTES.HR_DEPARTMENTS, element: <DepartmentsPage /> },
  { path: ROUTES.HR_EMPLOYEES, element: <EmployeesPage /> },
  { path: ROUTES.HR_REPORTS, element: <ReportsPage /> },
  { path: ROUTES.HR_SETTINGS, element: <SettingsPage /> },
];

const createRouter = import.meta.env.VITE_ROUTER === "hash" ? createHashRouter : createBrowserRouter;

export const router = createRouter([
  { path: "/", element: <HomeRedirect /> },
  {
    element: <GuestRoute />,
    children: [{ path: ROUTES.LOGIN, element: <LoginPage /> }],
  },
  roleArea([ROLES.EMPLOYEE], employeePages),
  roleArea([ROLES.EMPLOYEE, ROLES.MANAGER], ownReviewPages),
  roleArea([ROLES.MANAGER], managerPages),
  roleArea([ROLES.HR], hrPages),
  { path: "*", element: <Navigate to="/" replace /> },
]);
