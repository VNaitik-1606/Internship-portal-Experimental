const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: true },
    companyLogo: { type: String, default: '' },
    description: { type: String, required: [true, 'Description is required'] },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    skillsRequired: { type: [String], default: [] },
    location: { type: String, required: true },
    workMode: { type: String, enum: ['Remote', 'On-site', 'Hybrid'], default: 'On-site' },
    type: { type: String, enum: ['Internship', 'Full-Time', 'Part-Time'], default: 'Internship' },
    category: { type: String, default: 'General' },
    stipend: { type: Number, default: 0 },
    stipendType: { type: String, enum: ['Fixed', 'Unpaid', 'Performance-based'], default: 'Fixed' },
    duration: { type: String, default: '3 Months' },
    openings: { type: Number, default: 1 },
    applicationDeadline: { type: Date },
    status: { type: String, enum: ['Open', 'Closed'], default: 'Open' },
    applicantsCount: { type: Number, default: 0 },
    perks: { type: [String], default: [] },
  },
  { timestamps: true }
);

internshipSchema.index({ title: 'text', description: 'text', skillsRequired: 'text', companyName: 'text' });

module.exports = mongoose.model('Internship', internshipSchema);
