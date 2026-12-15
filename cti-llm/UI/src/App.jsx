import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { Sidebar } from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import IocTable from "./pages/IOCPage";
import ChatbotPage from "./pages/ChatbotPage";
import LogsViewer from "./pages/LogsViewer";
import SettingsPage from "./pages/SettingsPage";
import IPEnrichmentPage from "./pages/IPEnrichmentPage";
import PrivateRoute from "./components/PrivateRoute";
import LoginModal from "./components/LoginModal";

export default function App() {
  const { token } = useAuth();
  const [loginVisible, setLoginVisible] = useState(!token);

  useEffect(() => {
    setLoginVisible(!token);
  }, [token]);

  return (
    <>
      <LoginModal open={loginVisible} onClose={() => setLoginVisible(false)} />
      <Router>
        <div className="flex h-screen bg-primary-light">
          <Sidebar />
          <main className="flex-1 overflow-y-auto p-6">
            <Routes>
              <Route
                path="/"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <PrivateRoute>
                    <SettingsPage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/ioc"
                element={
                  <PrivateRoute>
                    <IocTable />
                  </PrivateRoute>
                }
              />
              <Route
                path="/chatbot"
                element={
                  <PrivateRoute>
                    <ChatbotPage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/logs"
                element={
                  <PrivateRoute>
                    <LogsViewer />
                  </PrivateRoute>
                }
              />
              <Route
                path="/ip-enrichment"
                element={
                  <PrivateRoute>
                    <IPEnrichmentPage />
                  </PrivateRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </Router>
    </>
  );
}