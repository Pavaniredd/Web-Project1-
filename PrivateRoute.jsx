import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import useAuthStore from './store/useAuthStore';
// Import pages (you must create these files)
import Login from './pages/Login'; 
import Dashboard from './pages/Dashboard';
import TaskManagement from './pages/TaskManagement';
import Navbar from './components/Navbar';

// RBAC & Auth Guard Component
const PrivateRoute = ({ allowedRoles }) => {
    const { user } = useAuthStore();
    
    // 1. Check if user is logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    
    // 2. Check if user role is authorized (RBAC)
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect unauthorized users (e.g., a 'User' trying to access '/tasks')
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />; // Render the child route
};
export default PrivateRoute;