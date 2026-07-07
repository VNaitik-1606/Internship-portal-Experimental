import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Users, Pencil, Trash2, MapPin } from 'lucide-react';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';

const EmployerInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/internships/employer/mine');
      setInternships(data.internships);
    } catch (err) {
      toast.error('Failed to load your postings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this internship posting? This will also remove its applications.')) return;
    try {
      await api.delete(`/internships/${id}`);
      toast.success('Internship deleted');
      setInternships((prev) => prev.filter((i) => i._id !== id));
    } catch (err) {
      toast.error('Failed to delete internship');
    }
  };

  if (loading) return <Loader full />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>My Postings</h1>
        <Link to="/post-internship" className="btn btn-primary">
          <Plus size={16} /> Post New Internship
        </Link>
      </div>

      {internships.length === 0 ? (
        <p className="empty-state">You haven't posted any internships yet.</p>
      ) : (
        <div className="table-list">
          {internships.map((i) => (
            <div key={i._id} className="table-row">
              <div className="table-row-main">
                <Link to={`/internships/${i._id}`} className="table-row-title">{i.title}</Link>
                <span className="tag"><MapPin size={13} /> {i.location}</span>
                <span className={`status-pill ${i.status === 'Open' ? 'open' : 'closed'}`}>{i.status}</span>
              </div>
              <div className="table-row-actions">
                <Link to={`/employer/internships/${i._id}/applicants`} className="btn btn-outline btn-sm">
                  <Users size={14} /> {i.applicantsCount || 0} Applicants
                </Link>
                <Link to={`/post-internship/${i._id}`} className="btn btn-ghost btn-sm">
                  <Pencil size={14} />
                </Link>
                <button className="btn btn-ghost btn-sm danger" onClick={() => handleDelete(i._id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployerInternships;
