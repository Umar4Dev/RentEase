import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi } from "../api/modules/auth";

const AuthContext = createContext(null);

const isMockState = () =>
  new URLSearchParams(window.location.search).get("mockState") === "1";

const hasRole = (user, role) => {
  const roles = Array.isArray(user?.roles) ? user.roles : [user?.role];
  return roles.includes(role);
};

const persistSession = (data) => {
  if (!data?.token || !data.user) {
    throw new Error("The server did not return a valid sign-in session");
  }
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
};

const clearStoredSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(
    () => !isMockState() && Boolean(localStorage.getItem("token")),
  );

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      if (isMockState()) {
        clearStoredSession();
        setUser(null);
        setIsLoading(false);
        return;
      }

      const token = localStorage.getItem("token");
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const data = await authApi.getCurrentUser();

        if (active) {
          localStorage.setItem("user", JSON.stringify(data.user));
          setUser(data.user);
        }
      } catch (requestError) {
        if (active) {
          clearStoredSession();
          setUser(null);
          console.error(
            "Unable to restore the RentEase session:",
            requestError.response?.data?.message || requestError.message,
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    const handleSessionUpdated = (event) => {
      setUser(event.detail.user);
    };
    const handleSessionExpired = () => {
      clearStoredSession();
      setUser(null);
    };

    window.addEventListener("rentease:session-updated", handleSessionUpdated);
    window.addEventListener("rentease:session-expired", handleSessionExpired);
    restoreSession();
    return () => {
      active = false;
      window.removeEventListener("rentease:session-updated", handleSessionUpdated);
      window.removeEventListener("rentease:session-expired", handleSessionExpired);
    };
  }, []);

  const saveSession = useCallback((data) => {
    persistSession(data);
    setUser(data.user);
  }, []);

  const login = useCallback(
    async (email, password, expectedRole = "user") => {
      const data = await authApi.login({ email, password });
      if (!hasRole(data.user, expectedRole)) {
        const roleError =
          expectedRole === "user"
            ? "This account is not a customer account"
            : `This account does not have ${expectedRole} access`;
        let revokeError;
        try {
          await authApi.logout(data.token);
        } catch (error) {
          revokeError = error;
        } finally {
          clearStoredSession();
          setUser(null);
        }
        if (revokeError) {
          throw new Error(
            `${roleError}. Its login session could not be revoked.`,
          );
        }
        throw new Error(roleError);
      }
      saveSession(data);
      return data.user;
    },
    [saveSession],
  );

  const register = useCallback(async (form) => {
    const data = await authApi.register(form);
    clearStoredSession();
    setUser(null);
    return data;
  }, []);

  const requestPasswordReset = useCallback(
    async (email) => authApi.requestPasswordReset(email),
    [],
  );

  const resetPassword = useCallback(async (token, password) => {
    const data = await authApi.resetPassword(token, password);
    clearStoredSession();
    setUser(null);
    return data;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    clearStoredSession();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isMockState: isMockState(),
        login,
        register,
        requestPasswordReset,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
