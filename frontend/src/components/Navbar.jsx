import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand">
          <i className="fas fa-headset"></i> HelpDesk
        </Link>
        <ul className="nav-links">
          {user ? (
            <>
              <li><Link to="/dashboard"><i className="fas fa-chart-pie"></i> Dashboard</Link></li>
              {user.role === 'admin' && (
                <li><Link to="/tickets"><i className="fas fa-ticket-alt"></i> All Tickets</Link></li>
              )}
              <li>
                <span className="user-badge">
                  <i className="fas fa-user-circle"></i> {user.name} ({user.role})
                </span>
              </li>
              <li><button onClick={handleLogout}><i className="fas fa-sign-out-alt"></i> Logout</button></li>
            </>
          ) : (
            <>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Register</Link></li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;