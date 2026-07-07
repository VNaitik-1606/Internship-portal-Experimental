const express = require('express');
const { protect } = require('../middleware/auth');
const { uploadResume } = require('../middleware/upload');
const { checkResumeScore, checkResumeAgainstInternship } = require('../controllers/atsController');

const router = express.Router();

// Public standalone resume checker tool (upload PDF + paste JD)
router.post('/check', uploadResume.single('resume'), checkResumeScore);

// Score the logged-in student's saved resume against a real internship
router.post('/check/:internshipId', protect, checkResumeAgainstInternship);

module.exports = router;
