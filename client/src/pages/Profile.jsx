import React, { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Upload, FileText, Camera, Save, User as UserIcon } from 'lucide-react';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';

const Profile = () => {
  const { user, loading, updateUser } = useAuth();
  const resumeInputRef = useRef(null);
  const avatarInputRef = useRef(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(null);

  React.useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        headline: user.headline || '',
        bio: user.bio || '',
        location: user.location || '',
        phone: user.phone || '',
        skills: (user.skills || []).join(', '),
        linkedin: user.linkedin || '',
        github: user.github || '',
        portfolio: user.portfolio || '',
        companyName: user.companyName || '',
        companyWebsite: user.companyWebsite || '',
        companyDescription: user.companyDescription || '',
        industry: user.industry || '',
      });
    }
  }, [user]);

  if (loading || !form) return <Loader full />;
  if (!user) return <p className="empty-state">Please login to view your profile.</p>;

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') return toast.error('Only PDF files are supported');

    setUploadingResume(true);
    const fd = new FormData();
    fd.append('resume', file);
    try {
      const { data } = await api.post('/auth/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(data.user);
      toast.success('Resume uploaded! Skills & text extracted for AI ATS scoring.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resume upload failed');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingAvatar(true);
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const { data } = await api.post('/auth/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(data.user);
      toast.success('Photo updated');
    } catch (err) {
      toast.error('Photo upload failed');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean) };
      const { data } = await api.put('/auth/profile', payload);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-cover">
        <div className="profile-avatar-wrap">
          {(user.avatar || user.companyLogo) ? (
            <img src={user.avatar || user.companyLogo} alt={user.name} className="profile-avatar" />
          ) : (
            <div className="profile-avatar fallback"><UserIcon size={36} /></div>
          )}
          <button className="avatar-edit-btn" onClick={() => avatarInputRef.current.click()} disabled={uploadingAvatar}>
            <Camera size={14} />
          </button>
          <input ref={avatarInputRef} type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
        </div>
        <div>
          <h1>{user.name}</h1>
          <p className="muted">{user.email} · <span className="role-badge">{user.role}</span></p>
        </div>
      </div>

      <div className="profile-grid">
        <form className="card-form" onSubmit={handleSave}>
          <h2>Basic Info</h2>
          <label>
            Name
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          {user.role === 'student' ? (
            <label>
              Headline
              <input type="text" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="e.g. CS Undergrad | Aspiring Developer" />
            </label>
          ) : (
            <>
              <label>
                Company Name
                <input type="text" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
              </label>
              <label>
                Industry
                <input type="text" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
              </label>
              <label>
                Company Website
                <input type="text" value={form.companyWebsite} onChange={(e) => setForm({ ...form, companyWebsite: e.target.value })} />
              </label>
              <label>
                Company Description
                <textarea rows={3} value={form.companyDescription} onChange={(e) => setForm({ ...form, companyDescription: e.target.value })} />
              </label>
            </>
          )}

          <label>
            Bio
            <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </label>
          <div className="form-grid">
            <label>
              Location
              <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </label>
            <label>
              Phone
              <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
          </div>

          {user.role === 'student' && (
            <label>
              Skills (comma separated)
              <input type="text" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="React, Node.js, MongoDB" />
            </label>
          )}

          <div className="form-grid">
            <label>
              LinkedIn
              <input type="text" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
            </label>
            <label>
              GitHub
              <input type="text" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} />
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {user.role === 'student' && (
          <div className="resume-panel">
            <h2>Resume</h2>
            <p className="muted">Upload a PDF resume — our AI extracts the text and uses it to compute your ATS match score for every internship.</p>

            {user.resumeUrl ? (
              <div className="resume-info">
                <FileText size={20} />
                <div>
                  <a href={user.resumeUrl} target="_blank" rel="noreferrer">{user.resumeFileName || 'View current resume'}</a>
                  <p className="muted small">Resume text extracted ({user.resumeText?.length || 0} characters)</p>
                </div>
              </div>
            ) : (
              <p className="muted">No resume uploaded yet.</p>
            )}

            <button className="btn btn-outline btn-block" onClick={() => resumeInputRef.current.click()} disabled={uploadingResume}>
              <Upload size={16} /> {uploadingResume ? 'Uploading...' : user.resumeUrl ? 'Replace Resume' : 'Upload Resume (PDF)'}
            </button>
            <input ref={resumeInputRef} type="file" accept="application/pdf" hidden onChange={handleResumeUpload} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
