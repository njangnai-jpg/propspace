import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import HomePage           from './pages/HomePage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import LoginPage          from './pages/LoginPage';
import RegisterPage       from './pages/RegisterPage';
import DashboardPage      from './pages/DashboardPage';
import PropertyFormPage   from './pages/PropertyFormPage';
import ProfilePage        from './pages/ProfilePage';

import './styles.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>

          {/* ── Public routes ─────────────────────────── */}
          <Route path="/"               element={<HomePage />} />
          <Route path="/properties/:id" element={<PropertyDetailPage />} />
          <Route path="/login"          element={<LoginPage />} />
          <Route path="/register"       element={<RegisterPage />} />

          {/* ── Protected routes (require valid JWT) ──── */}
          {/* REQUIREMENT: Route guards — unauthenticated users redirected to /login */}
          <Route
            path="/dashboard"
            element={<ProtectedRoute><DashboardPage /></ProtectedRoute>}
          />
          <Route
            path="/dashboard/create"
            element={<ProtectedRoute><PropertyFormPage /></ProtectedRoute>}
          />
          <Route
            path="/dashboard/edit/:id"
            element={<ProtectedRoute><PropertyFormPage /></ProtectedRoute>}
          />
          <Route
            path="/dashboard/profile"
            element={<ProtectedRoute><ProfilePage /></ProtectedRoute>}
          />

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
