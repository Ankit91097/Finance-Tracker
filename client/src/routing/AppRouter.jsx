import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUser } from "../features/authSlice";

import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";

import Login from "../pages/Login";
import Register from "../pages/Register";
import DashBoard from "../pages/DashBoard";
import Transactions from "../pages/Transactions";
import Categories from "../pages/Categories";
import Budgets from "../pages/Budgets";
import Reports from "../pages/Reports";
import Reminders from "../pages/Reminders";
import Profile from "../pages/Profile";

const AppRouter = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, sessionLoading } = useSelector((s) => s.auth);

  // Restore session on page load
  useEffect(() => {
    dispatch(getCurrentUser());
  }, [dispatch]);

  return (
    <Routes>
      {/* Public — only redirect to dashboard once session check is done */}
      <Route
        path="/login"
        element={!sessionLoading && isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={!sessionLoading && isAuthenticated ? <Navigate to="/" replace /> : <Register />}
      />

      {/* Protected — wrapped in Layout */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<DashBoard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/reminders" element={<Reminders />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRouter;
