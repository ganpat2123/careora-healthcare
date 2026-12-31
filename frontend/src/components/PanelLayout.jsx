import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaRightFromBracket,
  FaArrowUpRightFromSquare } from
"react-icons/fa6";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/panels.css";

export default function PanelLayout({
  title,
  badge,
  navItems,
  children
}) {const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="panel-shell">
      <aside className={`panel-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="panel-brand">
          <h2 className="panel-brand-title">{t("Bundelkhand Hospital")}</h2>
          <span className="panel-brand-badge">{badge}</span>
        </div>

        <nav className="panel-nav" aria-label={`${badge} navigation`}>
          {navItems.map((item) =>
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) =>
            `panel-nav-link ${isActive ? "is-active" : ""}`
            }
            onClick={() => setSidebarOpen(false)}
          >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          )}
        </nav>

        <div className="panel-sidebar-footer">
          <Link to="/" className="panel-nav-link">
            <FaArrowUpRightFromSquare />
            <span>{t("View Public Website")}</span>
          </Link>

          <button
            type="button"
            className="panel-logout-btn"
            onClick={handleLogout}
          >
            <FaRightFromBracket />
            <span>{t("Logout")}</span>
          </button>
        </div>
      </aside>

      <div className="panel-main">
        <header className="panel-topbar">
          <div className="panel-topbar-left">
            <button
              type="button"
              className="panel-mobile-toggle"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={t("Toggle navigation menu")}
            >
              <FaBars />
            </button>

            <h1 className="panel-page-title">{title}</h1>
          </div>

          <div className="panel-user-pill">
            <strong>{user?.name || "User"}</strong>
            <span style={{ color: "#64748b", textTransform: "capitalize" }}>
              ({user?.role})
            </span>
          </div>
        </header>

        <main className="panel-content">{children}</main>
      </div>
    </div>);

}