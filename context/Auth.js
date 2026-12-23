import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext([null, () => {}, true]);

const AuthProvider = ({ children }) => {
  const [userAuth, setUserAuth] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    try {
      const data = localStorage.getItem("auth");
      if (data) {
        const parsedData = JSON.parse(data);
        if (parsedData && typeof parsedData === "object") {
          setUserAuth({ user: parsedData });
        }
      }
    } catch (error) {
      console.error("Failed to restore auth session:", error);
      localStorage.removeItem("auth");
    } finally {
      setAuthLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={[userAuth, setUserAuth, authLoading]}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => useContext(AuthContext);

export { useAuth, AuthProvider };
