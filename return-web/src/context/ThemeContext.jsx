// src/context/ThemeContext.js
import React, { createContext, useContext, useEffect, useState } from "react";

// Membuat context
const ThemeContext = createContext();

// Provider yang membungkus seluruh aplikasi
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState("light");

  // Saat aplikasi pertama kali dibuka → ambil tema dari localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem("app_theme") || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  // Setiap kali tema berubah → update <html data-theme="">
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("app_theme", theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Hook supaya halaman lain bisa akses theme lebih mudah
export const useTheme = () => useContext(ThemeContext);
