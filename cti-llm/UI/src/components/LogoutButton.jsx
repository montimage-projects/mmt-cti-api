import React from "react";
import { Button, message } from "antd";
import { useAuth } from "../context/AuthContext";

export default function LogoutButton() {
  const { logout } = useAuth();
  const handleLogout = () => {
    logout();
    message.info("Logged out");
  };
  return (
    <Button danger block onClick={handleLogout}>
      Logout
    </Button>
  );
}