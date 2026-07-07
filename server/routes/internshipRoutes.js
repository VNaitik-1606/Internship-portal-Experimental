const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  createInternship, getInternships, getInternshipById,
  updateInternship, deleteInternship, getMyPostedInternships,
} = require('../controllers/internshipController');

const router = express.Router();

router.get('/', getInternships);
router.get('/employer/mine', protect, authorize('employer', 'admin'), getMyPostedInternships);
router.get('/:id', getInternshipById);

router.post(
  '/',
  protect,
  authorize('employer', 'admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
  ],
  validate,
  createInternship
);

router.put('/:id', protect, authorize('employer', 'admin'), updateInternship);
router.delete('/:id', protect, authorize('employer', 'admin'), deleteInternship);

module.exports = router;
