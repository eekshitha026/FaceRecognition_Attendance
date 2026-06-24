import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import AttendanceMonitoring from './pages/AttendanceMonitoring';
import AttendanceReports from './pages/AttendanceReports';
import UnknownPersons from './pages/UnknownPersons';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><AttendanceMonitoring /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><AttendanceReports /></ProtectedRoute>} />
          <Route path="/unknown" element={<ProtectedRoute><UnknownPersons /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
