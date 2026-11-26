import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";

import { ROLE_HOME_ROUTES, ROLES } from "@/constants";
import AppShell from "@/layouts/AppShell";

const ShellPreviewPage = () => {
  return <h1 className="text-title">Page content</h1>;
};

const shellPreviewRoutes = Object.values(ROLES).map((role) => ({
  path: `${ROLE_HOME_ROUTES[role]}/*`,
  element: <AppShell role={role} />,
  children: [{ path: "*", element: <ShellPreviewPage /> }],
}));

const router = createBrowserRouter([
  { path: "/", element: <Navigate to={ROLE_HOME_ROUTES[ROLES.EMPLOYEE]} replace /> },
  ...shellPreviewRoutes,
]);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;
