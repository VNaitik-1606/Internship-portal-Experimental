import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserPlus, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', companyName: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Welcome to InternHub, ${user.name.split(' ')[0]}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <Briefcase size={28} />
          <span>InternHub</span>
        </div>
        <h1>Join InternHub</h1>
        <p className="auth-subtitle">Create your account to find internships or hire top talent.</p>

        <div className="role-switch">
          <button
            type="button"
            className={form.role === 'student' ? 'active' : ''}
            onClick={() => setForm({ ...form, role: 'student' })}
          >
            I'm a Student
          </button>
          <button
            type="button"
            className={form.role === 'employer' ? 'active' : ''}
            onClick={() => setForm({ ...form, role: 'employer' })}
          >
            I'm an Employer
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Full Name
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Jane Doe"
            />
          </label>

          {form.role === 'employer' && (
            <label>
              Company Name
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="Acme Corp"
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
            />
          </label>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            <UserPlus size={18} /> {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already on InternHub? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
