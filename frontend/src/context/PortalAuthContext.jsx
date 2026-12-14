import { createContext, useContext, useState } from "react";

const STORAGE_KEY = "renteasePortalUser";

export const portalDemoAccounts = {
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
  const [portalUser, setPortalUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const loginPortal = (role, email, password) => {
    const account = portalDemoAccounts[role];
    if (
      !account ||
      email.trim().toLowerCase() !== account.email ||
      password !== account.password
    ) {
      throw new Error(`Incorrect email or password for the ${role} portal.`);
    }

    const user = {
      id: `demo-${role}`,
      name: account.name,
      email: account.email,
      role: account.role,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    setPortalUser(user);
    return user;
  };

  const logoutPortal = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPortalUser(null);
  };

  return (
    <PortalAuthContext.Provider value={{ portalUser, loginPortal, logoutPortal }}>
      {children}
    </PortalAuthContext.Provider>
  );
}

export function usePortalAuth() {
  return useContext(PortalAuthContext);
}
