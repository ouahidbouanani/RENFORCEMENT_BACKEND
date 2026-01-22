import React from 'react';
import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { clearToken, getStoredToken } from '../api/client';
import { motion } from 'framer-motion';

export default function AdminLayout() {
  const navigate = useNavigate();
  const token = getStoredToken();

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  function logout() {
    clearToken();
    navigate('/admin/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/admin/submissions" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Admin Dashboard
          </Link>
          <button 
            onClick={logout}
            className="btn-danger"
          >
            Déconnexion
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
