import { Navigate, Outlet, useLocation } from "react-router-dom";

import FullPageLoader from "@/components/common/FullPageLoader";
import { ROLE_HOME_ROUTES, ROUTES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";

export const RequireAuth = ({ roles }) => {
  const { user, isCheckingSession } = useAuth();
  const location = useLocation();

  if (isCheckingSession) {
    return <FullPageLoader />;
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />;
  }

  const hasAllowedRole = !roles || roles.includes(user.role);

  if (!hasAllowedRole) {
    return <Navigate to={ROLE_HOME_ROUTES[user.role]} replace />;
  }

  return <Outlet />;
};

export const GuestRoute = () => {
  const { user, isCheckingSession } = useAuth();

  if (isCheckingSession) {
    return <FullPageLoader />;
  }

  if (user) {
    return <Navigate to={ROLE_HOME_ROUTES[user.role]} replace />;
  }

  return <Outlet />;
};

export const HomeRedirect = () => {
  const { user, isCheckingSession } = useAuth();

  if (isCheckingSession) {
    return <FullPageLoader />;
  }

  const target = user ? ROLE_HOME_ROUTES[user.role] : ROUTES.LOGIN;

  return <Navigate to={target} replace />;
};
