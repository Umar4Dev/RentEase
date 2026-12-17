import { createContext, useContext } from "react";
import { useAuth } from "./AuthContext";

const PortalAuthContext = createContext(null);

export function PortalAuthProvider({ children }) {
  const { user, login, logout, isLoading } = useAuth();

  const loginPortal = async (email, password) => {
    return login(email, password, "admin");
  };

  return (
    <PortalAuthContext.Provider
      value={{
        portalUser: user,
        loginPortal,
        logoutPortal: logout,
        isLoading,
      }}
    >
      {children}
    </PortalAuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortalAuth() {
  return useContext(PortalAuthContext);
}
