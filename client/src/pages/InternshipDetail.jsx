import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Briefcase, Wallet, Clock, Users, Building2, Sparkles, CheckCircle2 } from 'lucide-react';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import ATSScoreGauge from '../components/ATSScoreGauge.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const InternshipDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  const [checkingAts, setCheckingAts] = useState(false);
  const [atsResult, setAtsResult] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/internships/${id}`);
        setInternship(data.internship);
      } catch (err) {
        toast.error('Internship not found');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    if (user?.role === 'student') {
      api.get('/applications/mine').then(({ data }) => {
        setAlreadyApplied(data.applications.some((a) => a.internship?._id === id));
      }).catch(() => {});
    }
  }, [user, id]);

  const handleCheckAts = async () => {
    if (!user) return toast.error('Please login to check your ATS score');
    if (!user.resumeUrl) return toast.error('Please upload a resume to your profile first');
    setCheckingAts(true);
    try {
      const { data } = await api.post(`/ats/check/${id}`);
      setAtsResult(data.result);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not compute ATS score');
    } finally {
      setCheckingAts(false);
    }
  };

  const handleApply = async () => {
    if (!user) return navigate('/login', { state: { from: `/internships/${id}` } });
    if (user.role !== 'student') return toast.error('Only students can apply to internships');
    if (!user.resumeUrl) return toast.error('Please upload your resume in your profile before applying');

    setApplying(true);
    try {
      const { data } = await api.post(`/applications/${id}`, { coverLetter });
      toast.success(`Applied! Your AI ATS score: ${data.application.atsScore}%`);
      setAlreadyApplied(true);
      setAtsResult({
        score: data.application.atsScore,
        verdict: data.application.atsVerdict,
        matchedSkills: data.application.atsMatchedSkills,
        missingSkills: data.application.atsMissingSkills,
        strengths: data.application.atsStrengths,
        improvements: data.application.atsImprovements,
        feedback: data.application.atsFeedback,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <Loader full />;
  if (!internship) return <p className="empty-state">Internship not found.</p>;

  return (
    <div className="detail-page">
      <div className="detail-main">
        <div className="detail-header-card">
          <div className="company-logo lg">
            {internship.companyLogo ? (
              <img src={internship.companyLogo} alt={internship.companyName} />
            ) : (
              <span>{internship.companyName?.[0] || 'C'}</span>
            )}
          </div>
          <div>
            <h1>{internship.title}</h1>
            <p className="company-name"><Building2 size={16} /> {internship.companyName}</p>
            <div className="internship-tags">
              <span className="tag"><MapPin size={14} /> {internship.location}</span>
              <span className="tag"><Briefcase size={14} /> {internship.workMode}</span>
              <span className="tag"><Wallet size={14} /> {internship.stipend > 0 ? `₹${internship.stipend}/month` : 'Unpaid'}</span>
              <span className="tag"><Clock size={14} /> {internship.duration}</span>
              <span className="tag"><Users size={14} /> {internship.applicantsCount || 0} applicants</span>
            </div>
          </div>
        </div>

        <section className="detail-section">
          <h2>About this internship</h2>
          <p className="preline">{internship.description}</p>
        </section>

        {internship.responsibilities?.length > 0 && (
          <section className="detail-section">
            <h2>Responsibilities</h2>
            <ul>{internship.responsibilities.map((r, idx) => <li key={idx}>{r}</li>)}</ul>
          </section>
        )}

        {internship.requirements?.length > 0 && (
          <section className="detail-section">
            <h2>Requirements</h2>
            <ul>{internship.requirements.map((r, idx) => <li key={idx}>{r}</li>)}</ul>
          </section>
        )}

        {internship.skillsRequired?.length > 0 && (
          <section className="detail-section">
            <h2>Skills required</h2>
            <div className="skills-row">
              {internship.skillsRequired.map((s) => <span key={s} className="skill-chip">{s}</span>)}
            </div>
          </section>
        )}
      </div>

      <aside className="detail-sidebar">
        <div className="apply-card">
          {alreadyApplied ? (
            <div className="applied-banner"><CheckCircle2 size={18} /> You already applied</div>
          ) : (
            <>
              {user?.role === 'student' && (
                <textarea
                  placeholder="Optional cover letter / note to the recruiter..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={4}
                />
              )}
              <button className="btn btn-primary btn-block" onClick={handleApply} disabled={applying}>
                {applying ? 'Applying...' : 'Apply Now'}
              </button>
            </>
          )}

          <button className="btn btn-outline btn-block" onClick={handleCheckAts} disabled={checkingAts}>
            <Sparkles size={16} /> {checkingAts ? 'Analyzing...' : 'Check my AI ATS Score'}
          </button>

          {!user?.resumeUrl && user?.role === 'student' && (
            <p className="hint-text">
              <Link to="/profile">Upload your resume</Link> to unlock ATS scoring and apply.
            </p>
          )}
        </div>

        {atsResult && (
          <div className="ats-card">
            <div className="ats-card-top">
              <ATSScoreGauge score={atsResult.score} />
              <div>
                <h3>{atsResult.verdict}</h3>
                <p>{atsResult.feedback}</p>
              </div>
            </div>

            {atsResult.matchedSkills?.length > 0 && (
              <div className="ats-block">
                <h4>Matched skills</h4>
                <div className="skills-row">
                  {atsResult.matchedSkills.map((s) => <span key={s} className="skill-chip good">{s}</span>)}
                </div>
              </div>
            )}
            {atsResult.missingSkills?.length > 0 && (
              <div className="ats-block">
                <h4>Missing skills</h4>
                <div className="skills-row">
                  {atsResult.missingSkills.map((s) => <span key={s} className="skill-chip bad">{s}</span>)}
                </div>
              </div>
            )}
            {atsResult.improvements?.length > 0 && (
              <div className="ats-block">
                <h4>Suggested improvements</h4>
                <ul>{atsResult.improvements.map((imp, idx) => <li key={idx}>{imp}</li>)}</ul>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};

export default InternshipDetail;
