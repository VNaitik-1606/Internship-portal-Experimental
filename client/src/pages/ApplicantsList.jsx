import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FileText, Mail } from 'lucide-react';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import ATSScoreGauge from '../components/ATSScoreGauge.jsx';

const STATUS_OPTIONS = ['Applied', 'Shortlisted', 'Interview', 'Rejected', 'Hired'];

const ApplicantsList = () => {
  const { id } = useParams();
  const [applications, setApplications] = useState([]);
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/applications/internship/${id}`);
      setApplications(data.applications);
      setInternship(data.internship);
    } catch (err) {
      toast.error('Failed to load applicants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      setApplications((prev) => prev.map((a) => (a._id === appId ? { ...a, status } : a)));
      toast.success(`Marked as ${status}`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <Loader full />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Applicants — {internship?.title}</h1>
        <span className="tag">{applications.length} total, sorted by AI ATS score</span>
      </div>

      {applications.length === 0 ? (
        <p className="empty-state">No applications yet for this internship.</p>
      ) : (
        <div className="applicant-list">
          {applications.map((app) => (
            <div key={app._id} className="applicant-card">
              <ATSScoreGauge score={app.atsScore} size={72} />
              <div className="applicant-info">
                <Link to={`/profile?id=${app.applicant?._id}`} className="applicant-name">{app.applicant?.name}</Link>
                <p className="applicant-headline">{app.applicant?.headline}</p>
                <div className="skills-row">
                  {(app.applicant?.skills || []).slice(0, 6).map((s) => <span key={s} className="skill-chip">{s}</span>)}
                </div>
                <p className="ats-verdict-line"><strong>{app.atsVerdict}</strong> — {app.atsFeedback}</p>
                <div className="applicant-links">
                  <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                    <FileText size={14} /> View Resume
                  </a>
                  <a href={`mailto:${app.applicant?.email}`} className="btn btn-ghost btn-sm">
                    <Mail size={14} /> {app.applicant?.email}
                  </a>
                </div>
              </div>
              <div className="applicant-status">
                <select value={app.status} onChange={(e) => updateStatus(app._id, e.target.value)}>
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApplicantsList;
