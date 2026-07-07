import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import InternshipCard from '../components/InternshipCard.jsx';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const Internships = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState([]);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    workMode: searchParams.get('workMode') || '',
    category: searchParams.get('category') || '',
  });

  const fetchInternships = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { ...filters, page, limit: 9 };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const { data } = await api.get('/internships', { params });
      setInternships(data.internships);
      setPagination(data.pagination);
    } catch (err) {
      toast.error('Failed to load internships');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchInternships(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user && user.role === 'student') {
      api.get('/users/saved-internships').then(({ data }) => {
        setSavedIds(data.internships.map((i) => i._id));
      }).catch(() => {});
    }
  }, [user]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
    setSearchParams(params);
    fetchInternships(1);
  };

  const toggleSave = async (internshipId) => {
    if (!user) return toast.error('Please login to save internships');
    try {
      const { data } = await api.put(`/users/save-internship/${internshipId}`);
      setSavedIds((prev) =>
        data.saved ? [...prev, internshipId] : prev.filter((id) => id !== internshipId)
      );
      toast.success(data.saved ? 'Saved!' : 'Removed from saved');
    } catch (err) {
      toast.error('Something went wrong');
    }
  };

  return (
    <div className="listing-page">
      <aside className="filters-panel">
        <h3><SlidersHorizontal size={18} /> Filters</h3>
        <form onSubmit={handleFilterSubmit}>
          <label>
            Keyword
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Title, skill, company"
            />
          </label>
          <label>
            Location
            <input
              type="text"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              placeholder="City or Remote"
            />
          </label>
          <label>
            Work Mode
            <select value={filters.workMode} onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}>
              <option value="">Any</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </label>
          <label>
            Category
            <input
              type="text"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              placeholder="e.g. Web Development"
            />
          </label>
          <button type="submit" className="btn btn-primary btn-block">
            <Search size={16} /> Apply Filters
          </button>
        </form>
      </aside>

      <section className="listing-results">
        <div className="listing-header">
          <h2>{pagination.total} internship{pagination.total !== 1 ? 's' : ''} found</h2>
        </div>

        {loading ? (
          <Loader />
        ) : internships.length === 0 ? (
          <p className="empty-state">No internships match your filters. Try broadening your search.</p>
        ) : (
          <>
            <div className="internship-grid">
              {internships.map((i) => (
                <InternshipCard
                  key={i._id}
                  internship={i}
                  saved={savedIds.includes(i._id)}
                  onToggleSave={user?.role === 'student' ? toggleSave : undefined}
                />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                {Array.from({ length: pagination.pages }, (_, idx) => idx + 1).map((p) => (
                  <button
                    key={p}
                    className={p === pagination.page ? 'active' : ''}
                    onClick={() => fetchInternships(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default Internships;
