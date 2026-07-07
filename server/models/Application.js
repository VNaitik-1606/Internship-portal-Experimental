const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    internship: { type: mongoose.Schema.Types.ObjectId, ref: 'Internship', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    coverLetter: { type: String, default: '' },
    resumeUrl: { type: String, required: true },
    resumeText: { type: String, default: '' },

    // AI ATS Scoring
    atsScore: { type: Number, default: 0, min: 0, max: 100 },
    atsVerdict: { type: String, default: '' },
    atsMatchedSkills: { type: [String], default: [] },
    atsMissingSkills: { type: [String], default: [] },
    atsFeedback: { type: String, default: '' },
    atsStrengths: { type: [String], default: [] },
    atsImprovements: { type: [String], default: [] },

    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Interview', 'Rejected', 'Hired'],
      default: 'Applied',
    },
  },
  { timestamps: true }
);

applicationSchema.index({ internship: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
