const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getUserById, toggleSaveInternship, getSavedInternships } = require('../controllers/userController');

const router = express.Router();

router.get('/saved-internships', protect, authorize('student'), getSavedInternships);
router.put('/save-internship/:internshipId', protect, authorize('student'), toggleSaveInternship);
router.get('/:id', getUserById);

module.exports = router;
