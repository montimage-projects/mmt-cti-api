import React from 'react';
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LogoutButton from "./LogoutButton";

export function Sidebar() {
  const { token } = useAuth();
  const location = useLocation();
  if (!token) return null;

  const menuItems = [
    { path: "/", label: "Dashboard", icon: "􀋑" },
    { path: "/ioc", label: "IOC Table", icon: "􀤆" },
    { path: "/chatbot", label: "Chatbot", icon: "􀌫" },
    { path: "/logs", label: "Logs Viewer", icon: "􀓕" },
    { path: "/settings", label: "Settings", icon: "􀣋" },
  ];

  return (
    <div className="w-64 bg-primary-light h-full shadow-apple-md flex flex-col">
      <div className="py-8 px-5">
        <h1 className="text-xl font-semibold text-primary-dark tracking-tight">🛡️ CTI Dashboard</h1>
      </div>
      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-xl transition-all ${
                  location.pathname === item.path
                    ? "bg-primary text-white"
                    : "text-secondary-dark hover:bg-secondary-light"
                }`}
              >
                <span className="mr-3 text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-5">
        <LogoutButton />
      </div>
    </div>
  );
}