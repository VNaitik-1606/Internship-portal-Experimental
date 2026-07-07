const { extractTextFromPDF } = require('../utils/pdfParser');
const { scoreResumeAgainstJob } = require('../utils/atsScorer');

// @desc  Standalone ATS Resume Checker - upload a resume + paste a job description, get instant score
// @route POST /api/ats/check
exports.checkResumeScore = async (req, res, next) => {
  try {
    const { jobDescription, jobTitle, skillsRequired } = req.body;

    let resumeText = req.body.resumeText || '';
    if (req.file) {
      resumeText = await extractTextFromPDF(req.file.buffer);
    }

    if (!resumeText) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF resume or use your saved profile resume' });
    }
    if (!jobDescription) {
      return res.status(400).json({ success: false, message: 'Please provide a job description to compare against' });
    }

    const skillsArray = Array.isArray(skillsRequired)
      ? skillsRequired
      : typeof skillsRequired === 'string' && skillsRequired.length
      ? skillsRequired.split(',').map((s) => s.trim())
      : [];

    const result = await scoreResumeAgainstJob(resumeText, {
      title: jobTitle || '',
      description: jobDescription,
      skillsRequired: skillsArray,
      requirements: [],
    });

    res.json({ success: true, result });
  } catch (error) {
    next(error);
  }
};

// @desc  Score the logged-in student's saved resume against a given internship posting
// @route POST /api/ats/check/:internshipId
exports.checkResumeAgainstInternship = async (req, res, next) => {
  try {
    const Internship = require('../models/Internship');
    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    if (!req.user.resumeText) {
      return res.status(400).json({ success: false, message: 'Please upload a resume to your profile first' });
    }

    const result = await scoreResumeAgainstJob(req.user.resumeText, {
      title: internship.title,
      description: internship.description,
      skillsRequired: internship.skillsRequired,
      requirements: internship.requirements,
    });

    res.json({ success: true, result });
  } catch (error) {
    next(error);
  }
};
