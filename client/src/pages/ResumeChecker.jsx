import React, { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { UploadCloud, Sparkles, FileText } from 'lucide-react';
import api from '../api/axios.js';
import ATSScoreGauge from '../components/ATSScoreGauge.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const ResumeChecker = () => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [useSavedResume, setUseSavedResume] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [skills, setSkills] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f && f.type !== 'application/pdf') {
      toast.error('Only PDF files are supported');
      return;
    }
    setFile(f);
    setUseSavedResume(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!jobDescription.trim()) return toast.error('Please paste a job description');
    if (!file && !useSavedResume) return toast.error('Please upload a resume PDF or use your saved resume');

    setLoading(true);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('jobTitle', jobTitle);
      fd.append('jobDescription', jobDescription);
      fd.append('skillsRequired', skills);
      if (file) fd.append('resume', file);
      if (useSavedResume && user?.resumeText) fd.append('resumeText', user.resumeText);

      const { data } = await api.post('/ats/check', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(data.result);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to analyze resume');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resume-checker-page">
      <div className="page-intro">
        <h1><Sparkles size={26} /> AI ATS Resume Checker</h1>
        <p>Upload your resume and paste any job description to get an instant AI-powered ATS compatibility score, matched/missing skills, and improvement tips.</p>
      </div>

      <div className="checker-grid">
        <form className="card-form" onSubmit={handleSubmit}>
          <label>
            Resume
            <div className="upload-dropzone" onClick={() => fileInputRef.current.click()}>
              <UploadCloud size={24} />
              <p>{file ? file.name : 'Click to upload a PDF resume'}</p>
            </div>
            <input ref={fileInputRef} type="file" accept="application/pdf" hidden onChange={handleFileChange} />
          </label>

          {user?.role === 'student' && user?.resumeUrl && (
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={useSavedResume}
                onChange={(e) => { setUseSavedResume(e.target.checked); if (e.target.checked) setFile(null); }}
              />
              Use my saved profile resume instead ({user.resumeFileName})
            </label>
          )}

          <label>
            Job Title (optional)
            <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Frontend Developer Intern" />
          </label>

          <label>
            Job Description
            <textarea rows={7} required value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the full job description here..." />
          </label>

          <label>
            Key Skills (optional, comma separated)
            <input type="text" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="React, Node.js, MongoDB" />
          </label>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            <Sparkles size={16} /> {loading ? 'Analyzing with AI...' : 'Check ATS Score'}
          </button>
        </form>

        <div className="checker-result">
          {!result && !loading && (
            <div className="empty-state-box">
              <FileText size={36} />
              <p>Your AI ATS analysis will appear here.</p>
            </div>
          )}
          {loading && <div className="empty-state-box"><div className="spinner" /><p>Analyzing your resume with AI...</p></div>}

          {result && (
            <div className="ats-card">
              <div className="ats-card-top">
                <ATSScoreGauge score={result.score} size={110} />
                <div>
                  <h3>{result.verdict}</h3>
                  <p>{result.feedback}</p>
                </div>
              </div>

              {result.strengths?.length > 0 && (
                <div className="ats-block">
                  <h4>Strengths</h4>
                  <ul>{result.strengths.map((s, idx) => <li key={idx}>{s}</li>)}</ul>
                </div>
              )}
              {result.matchedSkills?.length > 0 && (
                <div className="ats-block">
                  <h4>Matched skills</h4>
                  <div className="skills-row">
                    {result.matchedSkills.map((s) => <span key={s} className="skill-chip good">{s}</span>)}
                  </div>
                </div>
              )}
              {result.missingSkills?.length > 0 && (
                <div className="ats-block">
                  <h4>Missing skills</h4>
                  <div className="skills-row">
                    {result.missingSkills.map((s) => <span key={s} className="skill-chip bad">{s}</span>)}
                  </div>
                </div>
              )}
              {result.improvements?.length > 0 && (
                <div className="ats-block">
                  <h4>Suggested improvements</h4>
                  <ul>{result.improvements.map((imp, idx) => <li key={idx}>{imp}</li>)}</ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeChecker;
