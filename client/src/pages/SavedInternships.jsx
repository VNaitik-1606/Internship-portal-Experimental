import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import InternshipCard from '../components/InternshipCard.jsx';
import Loader from '../components/Loader.jsx';

const SavedInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users/saved-internships');
      setInternships(data.internships);
    } catch (err) {
      toast.error('Failed to load saved internships');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleSave = async (internshipId) => {
    try {
      await api.put(`/users/save-internship/${internshipId}`);
      setInternships((prev) => prev.filter((i) => i._id !== internshipId));
      toast.success('Removed from saved');
    } catch (err) {
      toast.error('Something went wrong');
    }
  };

  if (loading) return <Loader full />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Saved Internships</h1>
      </div>
      {internships.length === 0 ? (
        <p className="empty-state">You haven't saved any internships yet.</p>
      ) : (
        <div className="internship-grid">
          {internships.map((i) => (
            <InternshipCard key={i._id} internship={i} saved onToggleSave={toggleSave} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedInternships;
