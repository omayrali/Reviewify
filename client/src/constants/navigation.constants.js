import {
  Building2,
  CalendarRange,
  ChartColumn,
  ClipboardCheck,
  ClipboardList,
  FileClock,
  Flag,
  History,
  House,
  RotateCcw,
  Users,
} from "lucide-react";

import { ROLES } from "./role.constants.js";
import { ROUTES } from "./route.constants.js";

export const NAV_ITEMS = Object.freeze({
  [ROLES.EMPLOYEE]: [
    { label: "Home", path: ROUTES.EMPLOYEE_HOME, icon: House },
    { label: "Self-assessment", path: ROUTES.EMPLOYEE_SELF_ASSESSMENT, icon: ClipboardList },
    { label: "Goals", path: ROUTES.EMPLOYEE_GOALS, icon: Flag },
    { label: "Reopen requests", path: ROUTES.EMPLOYEE_REOPEN_REQUESTS, icon: RotateCcw },
    { label: "Review history", path: ROUTES.EMPLOYEE_HISTORY, icon: History },
  ],
  [ROLES.MANAGER]: [
    { label: "Home", path: ROUTES.MANAGER_HOME, icon: House },
    { label: "Goal verification", path: ROUTES.MANAGER_GOAL_VERIFICATION, icon: ClipboardCheck },
    { label: "Reopen requests", path: ROUTES.MANAGER_REOPEN_REQUESTS, icon: RotateCcw },
    { label: "Reviews", path: ROUTES.MANAGER_REVIEWS, icon: FileClock },
  ],
  [ROLES.HR]: [
    { label: "Home", path: ROUTES.HR_HOME, icon: House },
    { label: "Review cycles", path: ROUTES.HR_CYCLES, icon: CalendarRange },
    { label: "Departments", path: ROUTES.HR_DEPARTMENTS, icon: Building2 },
    { label: "Employees", path: ROUTES.HR_EMPLOYEES, icon: Users },
    { label: "Reports", path: ROUTES.HR_REPORTS, icon: ChartColumn },
  ],
});
