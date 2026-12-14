import { createContext, useContext, useState } from "react";
import { useAuth } from "./AuthContext";

const STORAGE_KEY = "renteaseMockPortalUser";

const portalDemoAccounts = {
  admin: {
    email: "admin@gmail.com",
    password: "12345",
    name: "RentEase Admin",
    role: "admin",
  },
  vendor: {
    email: "vendor@gmail.com",
    password: "12345",
    name: "Rohan Kulkarni",
    role: "vendor",
  },
};

const PortalAuthContext = createContext(null);

export function PortalAuthProvider({ children }) {
  const { user, login, logout, isLoading, isMockState } = useAuth();
  const [mockUser, setMockUser] = useState(() => {
    if (new URLSearchParams(window.location.search).get("mockState") !== "1") {
      return null;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const portalUser = isMockState ? mockUser : user;

  const loginPortal = async (role, email, password) => {
    if (isMockState) {
      const account = portalDemoAccounts[role];
      if (
        !account ||
        email.trim().toLowerCase() !== account.email ||
        password !== account.password
      ) {
        throw new Error(`Incorrect email or password for the ${role} portal.`);
      }

      const demoUser = {
        id: `demo-${role}`,
        name: account.name,
        email: account.email,
        role: account.role,
        roles: [account.role],
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demoUser));
      setMockUser(demoUser);
      return demoUser;
    }

    return login(email, password, role);
  };

  const logoutPortal = async () => {
    if (isMockState) {
      localStorage.removeItem(STORAGE_KEY);
      setMockUser(null);
      return;
    }
    await logout();
  };

  return (
    <PortalAuthContext.Provider
      value={{ portalUser, loginPortal, logoutPortal, isLoading, isMockState }}
    >
      {children}
    </PortalAuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortalAuth() {
  return useContext(PortalAuthContext);
}
