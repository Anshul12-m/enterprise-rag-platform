import { useEffect } from "react";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { Toaster } from "react-hot-toast";

import AdminJobs from "./pages/admin/AdminJobs";
import AdminAuditLogs from "./pages/admin/AdminAuditLogs";
import AdminAIConfig from "./pages/admin/AdminAIConfig";
import OrganizationUsage from "./pages/OrganizationUsage";
// Pages
import AdminDashboard from "./pages/admin/AdminDashboard";

import AdminOrganizations from "./pages/admin/AdminOrganizations";

import AdminUsers from "./pages/admin/AdminUsers";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Organization from "./pages/Organization";
import Employees from "./pages/Employees";
import KnowledgeBases from "./pages/KnowledgeBases";
import Documents from "./pages/Documents";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";

// Route Protection

import ProtectedRoute from "./components/common/ProtectedRoutes";

import RoleRoute from "./components/common/RoleRoute";

import OrganizationRoute from "./components/common/OrganizationRoute";

// Layout

import MainLayout from "./components/layout/MainLayout";

// Store

import useAuthStore from "./store/authStore";
import Search from "./pages/Search";
import Analytics from "./pages/Analytics";

const App = () => {
  const loadUser = useAuthStore((state) => state.loadUser);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />

      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            {/* Common Routes */}

            <Route path="/profile" element={<Profile />} />

            {/* Organization Setup */}

            <Route
              element={
                <RoleRoute
                  allowedRoles={[
                    "organization_admin",
                    "knowledge_manager",
                    "employee",
                  ]}
                />
              }
            >
              <Route path="/organization" element={<Organization />} />
            </Route>

            {/* Organization Routes */}

            <Route element={<OrganizationRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />

              <Route path="/knowledge-bases" element={<KnowledgeBases />} />

              <Route path="/documents" element={<Documents />} />

              <Route path="/chat" element={<Chat />} />

              <Route path="/search" element={<Search />} />

              <Route
                element={<RoleRoute allowedRoles={["organization_admin"]} />}
              >
                <Route path="/employees" element={<Employees />} />
                <Route path="/usage" element={<OrganizationUsage />} />
                 <Route
        path="/audit-logs"
        element={<AdminAuditLogs />}
    />
              </Route>
            </Route>

            {/* Analytics Routes */}

            <Route
              element={
                <RoleRoute
                  allowedRoles={["organization_admin", "super_admin"]}
                />
              }
            >
              <Route path="/analytics" element={<Analytics />} />
            </Route>

            {/* Super Admin Routes */}

            <Route element={<RoleRoute allowedRoles={["super_admin"]} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />

              <Route
                path="/admin/organizations"
                element={<AdminOrganizations />}
              />

              <Route path="/admin/users" element={<AdminUsers />} />

              <Route path="/admin/ai-config" element={<AdminAIConfig />} />
              <Route path="/admin/jobs" element={<AdminJobs />} />
              <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
