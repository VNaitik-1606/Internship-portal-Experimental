import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Wallet, Clock, Bookmark } from 'lucide-react';

const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    ['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60],
  ];
  for (const [label, secs] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? 's' : ''} ago`;
  }
  return 'Just now';
};

const InternshipCard = ({ internship, saved, onToggleSave }) => {
  return (
    <div className="internship-card">
      <div className="internship-card-header">
        <div className="company-logo">
          {internship.companyLogo ? (
            <img src={internship.companyLogo} alt={internship.companyName} />
          ) : (
            <span>{internship.companyName?.[0] || 'C'}</span>
          )}
        </div>
        <div className="internship-card-title">
          <Link to={`/internships/${internship._id}`} className="internship-title-link">
            {internship.title}
          </Link>
          <p className="company-name">{internship.companyName}</p>
        </div>
        {onToggleSave && (
          <button className={`save-btn ${saved ? 'saved' : ''}`} onClick={() => onToggleSave(internship._id)} title="Save internship">
            <Bookmark size={18} fill={saved ? '#0a66c2' : 'none'} />
          </button>
        )}
      </div>

      <div className="internship-tags">
        <span className="tag"><MapPin size={14} /> {internship.location}</span>
        <span className="tag"><Briefcase size={14} /> {internship.workMode}</span>
        <span className="tag"><Wallet size={14} /> {internship.stipend > 0 ? `₹${internship.stipend}/month` : 'Unpaid'}</span>
        <span className="tag"><Clock size={14} /> {internship.duration}</span>
      </div>

      {internship.skillsRequired?.length > 0 && (
        <div className="skills-row">
          {internship.skillsRequired.slice(0, 5).map((skill) => (
            <span key={skill} className="skill-chip">{skill}</span>
          ))}
        </div>
      )}

      <div className="internship-card-footer">
        <span className="posted-time">Posted {timeAgo(internship.createdAt)}</span>
        <span className="applicants-count">{internship.applicantsCount || 0} applicants</span>
      </div>
    </div>
  );
};

export default InternshipCard;
