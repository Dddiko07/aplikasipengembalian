// src/App.js
import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Sidebar from "./components/Sidebar";
import PrivateRoute from "./components/PrivateRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ResiForm from "./pages/ResiForm";
import ResiList from "./pages/ResiList";
import ScanResi from "./pages/ScanResi";
import Settings from "./pages/Settings";

import "./styles.css";

const AppLayout = ({ children }) => {
  const location = useLocation();
  const { isAuth } = useAuth();

  // halaman tanpa sidebar
  const noSidebarPaths = ["/login", "/register"];

  const hideSidebar = noSidebarPaths.includes(location.pathname) || !isAuth;

  return (
    <div className="app">
      {!hideSidebar && <Sidebar />}
      <main className={hideSidebar ? "main main--full" : "main"}>{children}</main>
    </div>
  );
};

const App = () => {
  return (
    <AppLayout>
      <Routes>
        {/* public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* private */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Home />
            </PrivateRoute>
          }
        />
        <Route
          path="/resi"
          element={
            <PrivateRoute>
              <ResiList />
            </PrivateRoute>
          }
        />
        <Route
          path="/resi/new"
          element={
            <PrivateRoute>
              <ResiForm />
            </PrivateRoute>
          }
        />
        <Route
          path="/scan"
          element={
            <PrivateRoute>
              <ScanResi />
            </PrivateRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <PrivateRoute>
              <Settings />
            </PrivateRoute>
          }
        />

        {/* fallback */}
        <Route
          path="*"
          element={
            <div style={{ padding: 24 }}>
              <h1>404</h1>
              <p>Halaman tidak ditemukan.</p>
            </div>
          }
        />
      </Routes>
    </AppLayout>
  );
};

export default App;
