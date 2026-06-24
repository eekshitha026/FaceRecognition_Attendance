import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active fw-semibold' : ''}`;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container-fluid">
        <span className="navbar-brand fw-bold">Face Attendance</span>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/students" className={navLinkClass}>Students</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/attendance" className={navLinkClass}>Attendance</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/reports" className={navLinkClass}>Reports</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/unknown" className={navLinkClass}>Unknown Persons</NavLink>
            </li>
          </ul>
          <div className="d-flex align-items-center gap-3">
            <span className="text-white-50 small">Welcome, {admin?.username}</span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
