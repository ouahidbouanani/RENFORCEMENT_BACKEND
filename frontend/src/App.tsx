import React, { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { getStoredToken, setAuthToken } from './api/client';
import FormPage from './pages/FormPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import SubmissionDetailPage from './pages/SubmissionDetailPage';
import AdminLayout from './components/AdminLayout';


export default function App() {
  useEffect(() => {
    setAuthToken(getStoredToken());
  }, []);

  return (
    <Routes>
      <Route path="/" element={<FormPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route element={<AdminLayout />}>
        <Route path="/admin/submissions" element={<AdminDashboardPage />} />
        <Route path="/admin/submissions/:id" element={<SubmissionDetailPage />} />
      </Route>
    </Routes>
  );
}
