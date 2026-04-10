import React, { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { getStoredToken, setAuthToken } from './api/client';
import FormPage from './pages/FormPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminRegisterPage from './pages/AdminRegisterPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminHomePage from './pages/AdminHomePage';
import SubmissionDetailPage from './pages/SubmissionDetailPage';
import SubmissionSuccessPage from './pages/SubmissionSuccessPage';
import AdminLayout from './components/AdminLayout';


export default function App() {
  useEffect(() => {
    setAuthToken(getStoredToken());
  }, []);

  return (
    <Routes>
      <Route path="/" element={<FormPage />} />
      <Route path="/success" element={<SubmissionSuccessPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/register" element={<AdminRegisterPage />} />
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<AdminHomePage />} />
        <Route path="/admin/submissions" element={<AdminDashboardPage />} />
        <Route path="/admin/submissions/:id" element={<SubmissionDetailPage />} />
      </Route>
    </Routes>
  );
}
