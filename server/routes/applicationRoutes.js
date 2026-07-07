const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  applyToInternship, getMyApplications, getApplicationsForInternship,
  getAllApplicationsForEmployer, updateApplicationStatus, withdrawApplication,
} = require('../controllers/applicationController');

const router = express.Router();

router.get('/mine', protect, authorize('student'), getMyApplications);
router.get('/employer/all', protect, authorize('employer', 'admin'), getAllApplicationsForEmployer);
router.get('/internship/:internshipId', protect, authorize('employer', 'admin'), getApplicationsForInternship);
router.post('/:internshipId', protect, authorize('student'), applyToInternship);
router.put('/:id/status', protect, authorize('employer', 'admin'), updateApplicationStatus);
router.delete('/:id', protect, authorize('student'), withdrawApplication);

module.exports = router;
