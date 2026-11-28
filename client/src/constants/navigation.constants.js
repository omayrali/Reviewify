import {
  Building2,
  CalendarRange,
  ChartColumn,
  ClipboardList,
  FileClock,
  Flag,
  History,
  House,
  RotateCcw,
  Users,
} from "lucide-react";

import { SHELL_MESSAGES } from "./message.constants.js";
import { ROLES } from "./role.constants.js";
import { ROUTES } from "./route.constants.js";

export const NAV_ITEMS = Object.freeze({
  [ROLES.EMPLOYEE]: [
    {
      title: SHELL_MESSAGES.MENU,
      items: [
        { label: "Home", path: ROUTES.EMPLOYEE_HOME, icon: House },
        { label: "Self-assessment", path: ROUTES.EMPLOYEE_SELF_ASSESSMENT, icon: ClipboardList },
        { label: "Goals", path: ROUTES.EMPLOYEE_GOALS, icon: Flag },
        { label: "Reopen requests", path: ROUTES.EMPLOYEE_REOPEN_REQUESTS, icon: RotateCcw },
        { label: "Review history", path: ROUTES.EMPLOYEE_HISTORY, icon: History },
      ],
    },
  ],
  [ROLES.MANAGER]: [
    {
      title: SHELL_MESSAGES.MY_TEAM,
      items: [
        { label: "Home", path: ROUTES.MANAGER_HOME, icon: House },
        { label: "Reviews", path: ROUTES.MANAGER_REVIEWS, icon: FileClock },
        { label: "Reopen requests", path: ROUTES.MANAGER_REOPEN_REQUESTS, icon: RotateCcw },
        { label: "Team history", path: ROUTES.MANAGER_TEAM, icon: Users },
      ],
    },
    {
      title: SHELL_MESSAGES.MY_REVIEW,
      items: [
        { label: "Self-assessment", path: ROUTES.EMPLOYEE_SELF_ASSESSMENT, icon: ClipboardList },
        { label: "Goals", path: ROUTES.EMPLOYEE_GOALS, icon: Flag },
        { label: "Reopen requests", path: ROUTES.EMPLOYEE_REOPEN_REQUESTS, icon: RotateCcw },
      ],
    },
  ],
  [ROLES.HR]: [
    {
      title: SHELL_MESSAGES.MENU,
      items: [
        { label: "Home", path: ROUTES.HR_HOME, icon: House },
        { label: "Review cycles", path: ROUTES.HR_CYCLES, icon: CalendarRange },
        { label: "Departments", path: ROUTES.HR_DEPARTMENTS, icon: Building2 },
        { label: "Employees", path: ROUTES.HR_EMPLOYEES, icon: Users },
        { label: "Reports", path: ROUTES.HR_REPORTS, icon: ChartColumn },
      ],
    },
  ],
});
