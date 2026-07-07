import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';

const emptyForm = {
  title: '', description: '', location: '', workMode: 'On-site', type: 'Internship',
  category: '', stipend: 0, stipendType: 'Fixed', duration: '3 Months', openings: 1,
  skillsRequired: '', requirements: '', responsibilities: '', perks: '',
};

const PostInternship = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const { data } = await api.get(`/internships/${id}`);
        const i = data.internship;
        setForm({
          title: i.title, description: i.description, location: i.location, workMode: i.workMode,
          type: i.type, category: i.category, stipend: i.stipend, stipendType: i.stipendType,
          duration: i.duration, openings: i.openings,
          skillsRequired: (i.skillsRequired || []).join(', '),
          requirements: (i.requirements || []).join('\n'),
          responsibilities: (i.responsibilities || []).join('\n'),
          perks: (i.perks || []).join(', '),
        });
      } catch (err) {
        toast.error('Could not load internship for editing');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        stipend: Number(form.stipend) || 0,
        openings: Number(form.openings) || 1,
        skillsRequired: form.skillsRequired.split(',').map((s) => s.trim()).filter(Boolean),
        requirements: form.requirements.split('\n').map((s) => s.trim()).filter(Boolean),
        responsibilities: form.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean),
        perks: form.perks.split(',').map((s) => s.trim()).filter(Boolean),
      };

      if (id) {
        await api.put(`/internships/${id}`, payload);
        toast.success('Internship updated');
      } else {
        await api.post('/internships', payload);
        toast.success('Internship posted successfully');
      }
      navigate('/employer/internships');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save internship');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader full />;

  return (
    <div className="form-page">
      <h1>{id ? 'Edit Internship' : 'Post a New Internship'}</h1>
      <form onSubmit={handleSubmit} className="card-form">
        <label>
          Title
          <input type="text" required value={form.title} onChange={handleChange('title')} placeholder="e.g. Frontend Developer Intern" />
        </label>

        <label>
          Description
          <textarea rows={5} required value={form.description} onChange={handleChange('description')} placeholder="Describe the role..." />
        </label>

        <div className="form-grid">
          <label>
            Location
            <input type="text" required value={form.location} onChange={handleChange('location')} placeholder="e.g. Bengaluru or Remote" />
          </label>
          <label>
            Work Mode
            <select value={form.workMode} onChange={handleChange('workMode')}>
              <option>On-site</option>
              <option>Remote</option>
              <option>Hybrid</option>
            </select>
          </label>
          <label>
            Category
            <input type="text" value={form.category} onChange={handleChange('category')} placeholder="e.g. Web Development" />
          </label>
          <label>
            Duration
            <input type="text" value={form.duration} onChange={handleChange('duration')} placeholder="e.g. 3 Months" />
          </label>
          <label>
            Stipend (₹/month)
            <input type="number" min="0" value={form.stipend} onChange={handleChange('stipend')} />
          </label>
          <label>
            Openings
            <input type="number" min="1" value={form.openings} onChange={handleChange('openings')} />
          </label>
        </div>

        <label>
          Skills Required (comma separated)
          <input type="text" value={form.skillsRequired} onChange={handleChange('skillsRequired')} placeholder="React, Node.js, MongoDB" />
        </label>

        <label>
          Responsibilities (one per line)
          <textarea rows={4} value={form.responsibilities} onChange={handleChange('responsibilities')} />
        </label>

        <label>
          Requirements (one per line)
          <textarea rows={4} value={form.requirements} onChange={handleChange('requirements')} />
        </label>

        <label>
          Perks (comma separated)
          <input type="text" value={form.perks} onChange={handleChange('perks')} placeholder="Certificate, Letter of Recommendation, Flexible hours" />
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
          <Save size={16} /> {saving ? 'Saving...' : id ? 'Update Internship' : 'Post Internship'}
        </button>
      </form>
    </div>
  );
};

export default PostInternship;
