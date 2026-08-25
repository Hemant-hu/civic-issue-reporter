import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="app-header">
      <Link to="/" className="logo-brand">
        <div className="logo-icon">🏙️</div>
        <span className="logo-text">CivicReporter</span>
      </Link>

      <nav className="nav-links">
        <NavLink
          to="/"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Home
        </NavLink>

        <NavLink
          to="/explore"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Live Map & Feed
        </NavLink>

        {user && user.role === "admin" && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Admin Portal
          </NavLink>
        )}

        {user && user.role === "public" && (
          <NavLink
            to="/report"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Report Issue
          </NavLink>
        )}

        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
            <div className="user-profile-pill">
              <span>👤 {user.username || "Citizen"}</span>
              <span
                className={`user-role-tag ${
                  user.role === "admin" ? "admin" : ""
                }`}
              >
                {user.role}
              </span>
            </div>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login" className="btn-login-nav">
            Sign In / Register
          </Link>
        )}
      </nav>
    </header>
  );
};

export default Header;
