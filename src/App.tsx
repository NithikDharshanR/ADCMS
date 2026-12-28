/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import HomePage from './pages/HomePage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import ProtectedRoute from './components/ProtectedRoute.tsx';
import DashboardLayout from './components/layout/DashboardLayout.tsx';

// Dashboard Components
import StudentDashboard from './pages/student/StudentDashboard.tsx';
import NewRequest from './pages/student/NewRequest.tsx';
import RequestDetails from './pages/student/RequestDetails.tsx';
import FacultyDashboard from './pages/faculty/FacultyDashboard.tsx';
import HODDashboard from './pages/hod/HODDashboard.tsx';
import PrincipalDashboard from './pages/principal/PrincipalDashboard.tsx';
import AdminDashboard from './pages/admin/AdminDashboard.tsx';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 font-sans antialiased text-gray-900">
        <Toaster position="bottom-right" richColors closeButton />
        <ErrorBoundary>
          <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Student Routes */}
          <Route 
            path="/student/*" 
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<StudentDashboard />} />
                    <Route path="requests" element={<StudentDashboard />} />
                    <Route path="new-request" element={<NewRequest />} />
                    <Route path="requests/:id" element={<RequestDetails />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Faculty/Staff Routes */}
          <Route 
            path="/faculty/*" 
            element={
              <ProtectedRoute allowedRoles={['FACULTY', 'DEPARTMENT', 'DEPT_STAFF', 'COORDINATOR', 'LIBRARY_STAFF', 'FINANCE_STAFF', 'TRANSPORT_STAFF']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<FacultyDashboard />} />
                    <Route path="approvals" element={<FacultyDashboard />} />
                    <Route path="bulk-upload" element={<FacultyDashboard />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* HOD Routes */}
          <Route 
            path="/hod/*" 
            element={
              <ProtectedRoute allowedRoles={['HOD']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<HODDashboard />} />
                    <Route path="sessions" element={<HODDashboard />} />
                    <Route path="enroll" element={<HODDashboard />} />
                    <Route path="roles" element={<HODDashboard />} />
                    <Route path="approvals" element={<HODDashboard />} />
                    <Route path="monitor" element={<HODDashboard />} />
                    <Route path="requests/:id" element={<RequestDetails />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Principal Routes */}
          <Route 
            path="/principal/*" 
            element={
              <ProtectedRoute allowedRoles={['PRINCIPAL']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<PrincipalDashboard />} />
                    <Route path="clearances" element={<PrincipalDashboard />} />
                    <Route path="requests/:id" element={<RequestDetails />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin/*" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="users" element={<AdminDashboard />} />
                    <Route path="sessions" element={<AdminDashboard />} />
                    <Route path="settings" element={<AdminDashboard />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
      </div>
    </Router>
  );
}

