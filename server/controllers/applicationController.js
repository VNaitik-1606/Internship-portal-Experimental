const Application = require('../models/Application');
const Internship = require('../models/Internship');
const { scoreResumeAgainstJob } = require('../utils/atsScorer');

// @desc  Apply to an internship (uses the student's stored resume) + AI ATS scoring
// @route POST /api/applications/:internshipId
exports.applyToInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }
    if (internship.status !== 'Open') {
      return res.status(400).json({ success: false, message: 'This internship is no longer accepting applications' });
    }

    if (!req.user.resumeUrl) {
      return res.status(400).json({ success: false, message: 'Please upload a resume to your profile before applying' });
    }

    const existing = await Application.findOne({ internship: internship._id, applicant: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already applied to this internship' });
    }

    const atsResult = await scoreResumeAgainstJob(req.user.resumeText, {
      title: internship.title,
      description: internship.description,
      skillsRequired: internship.skillsRequired,
      requirements: internship.requirements,
    });

    const application = await Application.create({
      internship: internship._id,
      applicant: req.user._id,
      employer: internship.employer,
      coverLetter: req.body.coverLetter || '',
      resumeUrl: req.user.resumeUrl,
      resumeText: req.user.resumeText,
      atsScore: atsResult.score,
      atsVerdict: atsResult.verdict,
      atsMatchedSkills: atsResult.matchedSkills,
      atsMissingSkills: atsResult.missingSkills,
      atsFeedback: atsResult.feedback,
      atsStrengths: atsResult.strengths,
      atsImprovements: atsResult.improvements,
    });

    internship.applicantsCount = (internship.applicantsCount || 0) + 1;
    await internship.save();

    res.status(201).json({ success: true, application });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'You have already applied to this internship' });
    }
    next(error);
  }
};

// @desc  Get applications submitted by the logged-in student
// @route GET /api/applications/mine
exports.getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .sort('-createdAt')
      .populate('internship', 'title companyName companyLogo location workMode status');
    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

// @desc  Get applicants for a specific internship (employer only), sorted by ATS score desc
// @route GET /api/applications/internship/:internshipId
exports.getApplicationsForInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    if (internship.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view these applicants' });
    }

    const applications = await Application.find({ internship: internship._id })
      .sort('-atsScore')
      .populate('applicant', 'name email avatar headline skills resumeUrl location');

    res.json({ success: true, applications, internship });
  } catch (error) {
    next(error);
  }
};

// @desc  Get all applications received across the employer's postings
// @route GET /api/applications/employer/all
exports.getAllApplicationsForEmployer = async (req, res, next) => {
  try {
    const applications = await Application.find({ employer: req.user._id })
      .sort('-createdAt')
      .populate('applicant', 'name email avatar headline')
      .populate('internship', 'title companyName');
    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

// @desc  Update application status (Shortlisted / Interview / Rejected / Hired)
// @route PUT /api/applications/:id/status
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Applied', 'Shortlisted', 'Interview', 'Rejected', 'Hired'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    if (application.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this application' });
    }

    application.status = status;
    await application.save();

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

// @desc  Withdraw / delete an application (student only, before decision)
// @route DELETE /api/applications/:id
exports.withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

    if (application.applicant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to withdraw this application' });
    }

    await application.deleteOne();
    await Internship.findByIdAndUpdate(application.internship, { $inc: { applicantsCount: -1 } });

    res.json({ success: true, message: 'Application withdrawn' });
  } catch (error) {
    next(error);
  }
};
