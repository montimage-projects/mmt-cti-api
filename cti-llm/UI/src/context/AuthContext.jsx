import React, { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Read token from localStorage on mount
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [userId, setUserId] = useState(() => localStorage.getItem("userId"));
  const [role, setRole] = useState(() => localStorage.getItem("role"));

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);

  useEffect(() => {
    if (userId) localStorage.setItem("userId", userId);
    else localStorage.removeItem("userId");
  }, [userId]);

  useEffect(() => {
    if (role) localStorage.setItem("role", role);
    else localStorage.removeItem("role");
  }, [role]);

  // Add in useEffect where you
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUserId = localStorage.getItem("userId");
    const storedRole = localStorage.getItem("role");

    if (storedToken && !token) {
      setToken(storedToken);
    }
    if (storedUserId && !userId) {
      setUserId(storedUserId);
    }
    if (storedRole && !role) {
      setRole(storedRole);
    }
  }, []);

  const login = (newToken, newUserId, newRole) => {
    setToken(newToken);
    setUserId(newUserId);
    setRole(newRole);
  };

  const logout = () => {
    setToken(null);
    setUserId(null);
    setRole(null);
  };

  const parseToken = (token) => {
    try {
      const decoded = jwtDecode(token); // Or your own decode function
      return {
        userId: decoded.id || decoded.sub || decoded._id,
        // Other user properties...
      };
    } catch (err) {
      console.error("Failed to parse token", err);
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ token, userId, role, login, logout, parseToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}