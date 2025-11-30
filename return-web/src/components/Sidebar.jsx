// src/components/Sidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Sidebar = () => {
  const { logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo">📦</span>
        <span className="sidebar__title">ReturnUkhti</span>
      </div>

      <nav className="sidebar__nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            "sidebar__link" + (isActive ? " sidebar__link--active" : "")
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/resi"
          className={({ isActive }) =>
            "sidebar__link" + (isActive ? " sidebar__link--active" : "")
          }
        >
          Daftar Resi
        </NavLink>
        <NavLink
          to="/resi/new"
          className={({ isActive }) =>
            "sidebar__link" + (isActive ? " sidebar__link--active" : "")
          }
        >
          Tambah Resi
        </NavLink>
        <NavLink
          to="/scan"
          className={({ isActive }) =>
            "sidebar__link" + (isActive ? " sidebar__link--active" : "")
          }
        >
          Scan Resi
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            "sidebar__link" + (isActive ? " sidebar__link--active" : "")
          }
        >
          Pengaturan
        </NavLink>
      </nav>

      <button className="sidebar__logout" onClick={logout}>
        Keluar
      </button>
    </aside>
  );
};

export default Sidebar;
