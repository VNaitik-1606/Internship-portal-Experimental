import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase, Search, User, LogOut, LayoutDashboard, FileText,
  Bookmark, Menu, X, Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <Briefcase size={26} strokeWidth={2.4} />
          <span>InternHub</span>
        </Link>

        <button className="navbar-toggle" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/internships" onClick={() => setMenuOpen(false)}>
            <Search size={18} />
            <span>Internships</span>
          </Link>
          <Link to="/resume-checker" onClick={() => setMenuOpen(false)}>
            <Sparkles size={18} />
            <span>AI ATS Checker</span>
          </Link>

          {user && user.role === 'employer' && (
            <Link to="/employer/internships" onClick={() => setMenuOpen(false)}>
              <LayoutDashboard size={18} />
              <span>My Postings</span>
            </Link>
          )}

          {user && user.role === 'student' && (
            <>
              <Link to="/applications" onClick={() => setMenuOpen(false)}>
                <FileText size={18} />
                <span>Applications</span>
              </Link>
              <Link to="/saved" onClick={() => setMenuOpen(false)}>
                <Bookmark size={18} />
                <span>Saved</span>
              </Link>
            </>
          )}

          {user ? (
            <>
              <Link to="/profile" className="navbar-avatar-link" onClick={() => setMenuOpen(false)}>
                {user.avatar || user.companyLogo ? (
                  <img src={user.avatar || user.companyLogo} alt={user.name} className="navbar-avatar" />
                ) : (
                  <span className="navbar-avatar-fallback"><User size={16} /></span>
                )}
                <span>{user.name?.split(' ')[0]}</span>
              </Link>
              <button className="btn btn-ghost" onClick={handleLogout}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setMenuOpen(false)}>Join Now</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
