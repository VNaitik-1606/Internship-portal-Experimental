const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const { uploadResume, uploadImage } = require('../middleware/upload');
const {
  register, login, logout, getMe, updateProfile, uploadResume: uploadResumeCtrl, uploadAvatar,
} = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('A valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['student', 'employer']).withMessage('Role must be student or employer'),
  ],
  validate,
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('A valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/resume', protect, uploadResume.single('resume'), uploadResumeCtrl);
router.post('/avatar', protect, uploadImage.single('avatar'), uploadAvatar);

module.exports = router;
