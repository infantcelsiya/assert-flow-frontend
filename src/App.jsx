import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { SocketProvider } from '@/context/SocketContext';
import { ProtectedRoute, RoleRoute } from '@/routes/ProtectedRoute';
import { DashboardLayout } from '@/layouts/DashboardLayout';

import LandingPage from '@/pages/auth/LandingPage';
import AdminLoginPage from '@/pages/auth/AdminLoginPage';
import AdminRegisterPage from '@/pages/auth/AdminRegisterPage';
import UserLoginPage from '@/pages/auth/UserLoginPage';
import UserRegisterPage from '@/pages/auth/UserRegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';

import AdminDashboard from '@/pages/admin/AdminDashboard';
import DepartmentsPage from '@/pages/admin/DepartmentsPage';
import EmployeesPage from '@/pages/admin/EmployeesPage';
import SettingsPage from '@/pages/admin/SettingsPage';

import ManagerDashboard from '@/pages/manager/ManagerDashboard';
import DepartmentDashboard from '@/pages/department/DepartmentDashboard';
import EmployeeDashboard from '@/pages/employee/EmployeeDashboard';

import AssetsPage from '@/pages/assets/AssetsPage';
import AllocationsPage from '@/pages/operations/AllocationsPage';
import TransfersPage from '@/pages/operations/TransfersPage';
import BookingsPage from '@/pages/operations/BookingsPage';
import MaintenancePage from '@/pages/operations/MaintenancePage';
import AuditsPage from '@/pages/operations/AuditsPage';
import ReportsPage from '@/pages/reports/ReportsPage';
import ActivityLogsPage from '@/pages/reports/ActivityLogsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SocketProvider>
            <Routes>
              {/* Public Landing & Auth Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/register" element={<AdminRegisterPage />} />
              <Route path="/login" element={<UserLoginPage />} />
              <Route path="/register" element={<UserRegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

              {/* Protected Routes inside Dashboard Layout */}
              <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                  {/* Admin Routes */}
                  <Route element={<RoleRoute allowedRoles={['Admin']} />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/departments" element={<DepartmentsPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                  </Route>

                  {/* Asset Manager Route */}
                  <Route element={<RoleRoute allowedRoles={['Asset Manager']} />}>
                    <Route path="/manager/dashboard" element={<ManagerDashboard />} />
                  </Route>

                  {/* Department Head Route */}
                  <Route element={<RoleRoute allowedRoles={['Department Head']} />}>
                    <Route path="/department/dashboard" element={<DepartmentDashboard />} />
                  </Route>

                  {/* Employee Route */}
                  <Route element={<RoleRoute allowedRoles={['Employee']} />}>
                    <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
                  </Route>

                  {/* Shared Role-Protected Feature Routes */}
                  <Route element={<RoleRoute allowedRoles={['Admin', 'Department Head']} />}>
                    <Route path="/employees" element={<EmployeesPage />} />
                  </Route>

                  <Route
                    element={
                      <RoleRoute allowedRoles={['Admin', 'Asset Manager', 'Department Head']} />
                    }
                  >
                    <Route path="/assets" element={<AssetsPage />} />
                    <Route path="/reports" element={<ReportsPage />} />
                  </Route>

                  <Route element={<RoleRoute allowedRoles={['Admin', 'Asset Manager']} />}>
                    <Route path="/audits" element={<AuditsPage />} />
                    <Route path="/activity-logs" element={<ActivityLogsPage />} />
                  </Route>

                  <Route
                    element={
                      <RoleRoute
                        allowedRoles={['Admin', 'Asset Manager', 'Department Head', 'Employee']}
                      />
                    }
                  >
                    <Route path="/allocations" element={<AllocationsPage />} />
                    <Route path="/transfers" element={<TransfersPage />} />
                    <Route path="/bookings" element={<BookingsPage />} />
                    <Route path="/maintenance" element={<MaintenancePage />} />
                  </Route>
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </SocketProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
