import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import ATSScoreGauge from '../components/ATSScoreGauge.jsx';

const statusClass = (status) => {
  switch (status) {
    case 'Shortlisted': return 'status-pill shortlisted';
    case 'Interview': return 'status-pill interview';
    case 'Hired': return 'status-pill hired';
    case 'Rejected': return 'status-pill closed';
    default: return 'status-pill open';
  }
};

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications/mine');
      setApplications(data.applications);
    } catch (err) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      setApplications((prev) => prev.filter((a) => a._id !== id));
      toast.success('Application withdrawn');
    } catch (err) {
      toast.error('Failed to withdraw application');
    }
  };

  if (loading) return <Loader full />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>My Applications</h1>
      </div>

      {applications.length === 0 ? (
        <p className="empty-state">You haven't applied to any internships yet. <Link to="/internships">Browse internships →</Link></p>
      ) : (
        <div className="applicant-list">
          {applications.map((app) => (
            <div key={app._id} className="applicant-card">
              <ATSScoreGauge score={app.atsScore} size={72} />
              <div className="applicant-info">
                <Link to={`/internships/${app.internship?._id}`} className="applicant-name">{app.internship?.title}</Link>
                <p className="applicant-headline">{app.internship?.companyName} · {app.internship?.location}</p>
                <p className="ats-verdict-line"><strong>{app.atsVerdict}</strong> — {app.atsFeedback}</p>
                <span className={statusClass(app.status)}>{app.status}</span>
              </div>
              {app.status === 'Applied' && (
                <button className="btn btn-ghost btn-sm danger" onClick={() => withdraw(app._id)}>
                  <Trash2 size={14} /> Withdraw
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
