import React from "react";
import { useAuth } from "../context/AuthContext";

export default function PrivateRoute({ children }) {
  const { token } = useAuth();
  // Don't render children if not authenticated
  return token ? children : null;
}