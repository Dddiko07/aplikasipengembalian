// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const t = res.data?.token;
      if (t) {
        localStorage.setItem("token", t);
        setToken(t);
        setUser(res.data.user || null);
      }
      return { success: true };
    } catch (err) {
      console.error("LOGIN ERR", err.response?.data || err.message);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Login gagal";
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      await api.post("/auth/register", { name, email, password });
      return { success: true };
    } catch (err) {
      console.error("REGISTER ERR", err.response?.data || err.message);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Registrasi gagal";
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    // kalau nanti punya endpoint /auth/me bisa dipanggil di sini
  }, []);

  return (
    <AuthContext.Provider
      value={{ token, user, loading, login, register, logout, isAuth: !!token }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
