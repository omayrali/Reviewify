import { useCallback, useEffect, useMemo, useState } from "react";

import * as authService from "@/services/auth.service";
import { setSessionHandlers } from "@/utils/axios.util";

import { AuthContext } from "./AuthContext";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    setSessionHandlers({ onSessionExpired: () => setUser(null) });
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadSession = async () => {
      try {
        const currentUser = await authService.getCurrentUser();

        if (isActive) {
          setUser(currentUser);
        }
      } catch {
        if (isActive) {
          setUser(null);
        }
      } finally {
        if (isActive) {
          setIsCheckingSession(false);
        }
      }
    };

    loadSession();

    return () => {
      isActive = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const loggedInUser = await authService.login(credentials);

    setUser(loggedInUser);

    return loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const changePassword = useCallback(async (passwords) => {
    await authService.changePassword(passwords);

    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isCheckingSession, login, logout, changePassword }),
    [user, isCheckingSession, login, logout, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
