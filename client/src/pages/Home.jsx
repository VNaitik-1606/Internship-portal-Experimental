import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, Briefcase, Users, TrendingUp, ShieldCheck } from 'lucide-react';
import api from '../api/axios.js';
import InternshipCard from '../components/InternshipCard.jsx';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Home = () => {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/internships', { params: { limit: 6 } });
        setFeatured(data.internships);
      } catch (err) {
        /* silent */
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set('search', query);
    if (location) params.set('location', location);
    navigate(`/internships?${params.toString()}`);
  };

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-inner">
          <h1>Find the internship that launches your career</h1>
          <p>Search thousands of internships and get instant AI-powered ATS resume feedback for every job you apply to.</p>

          <form className="search-bar" onSubmit={handleSearch}>
            <div className="search-field">
              <Search size={18} />
              <input
                type="text"
                placeholder="Job title, skill, or company"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="search-field">
              <Briefcase size={18} />
              <input
                type="text"
                placeholder="Location (e.g. Remote, Bengaluru)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">Search</button>
          </form>

          <div className="hero-cta-row">
            <Link to="/resume-checker" className="hero-cta-chip">
              <Sparkles size={16} /> Try the free AI ATS Resume Checker
            </Link>
            {!user && (
              <Link to="/register" className="hero-cta-chip alt">
                Are you hiring? Post an internship →
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="stats-strip">
        <div className="stat"><Briefcase size={22} /><div><strong>1,200+</strong><span>Active Internships</span></div></div>
        <div className="stat"><Users size={22} /><div><strong>15,000+</strong><span>Registered Students</span></div></div>
        <div className="stat"><TrendingUp size={22} /><div><strong>92%</strong><span>Avg. ATS Match Improvement</span></div></div>
        <div className="stat"><ShieldCheck size={22} /><div><strong>500+</strong><span>Verified Companies</span></div></div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Featured Internships</h2>
          <Link to="/internships" className="link-more">View all →</Link>
        </div>

        {loading ? (
          <Loader />
        ) : featured.length === 0 ? (
          <p className="empty-state">No internships yet — check back soon, or seed demo data on the backend.</p>
        ) : (
          <div className="internship-grid">
            {featured.map((i) => (
              <InternshipCard key={i._id} internship={i} />
            ))}
          </div>
        )}
      </section>

      <section className="how-it-works">
        <h2>How InternHub works</h2>
        <div className="steps">
          <div className="step">
            <span className="step-num">1</span>
            <h3>Build your profile</h3>
            <p>Upload your resume and let our AI extract your skills automatically.</p>
          </div>
          <div className="step">
            <span className="step-num">2</span>
            <h3>Get your ATS score</h3>
            <p>Our AI compares your resume against each job and scores your fit instantly.</p>
          </div>
          <div className="step">
            <span className="step-num">3</span>
            <h3>Apply with confidence</h3>
            <p>Improve your resume using AI feedback, then apply to internships that fit best.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
