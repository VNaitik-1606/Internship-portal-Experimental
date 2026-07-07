const User = require('../models/User');
const { sendTokenResponse } = require('../utils/generateToken');
const { uploadBufferToCloudinary } = require('../config/cloudinary');
const { extractTextFromPDF } = require('../utils/pdfParser');

// @desc  Register a new user (student or employer)
// @route POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, companyName } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role === 'employer' ? 'employer' : 'student',
      companyName: role === 'employer' ? companyName : undefined,
    });

    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

// @desc  Login
// @route POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// @desc  Logout - clears auth cookie
// @route POST /api/auth/logout
exports.logout = (req, res) => {
  res.cookie('token', 'none', { expires: new Date(Date.now() + 1000), httpOnly: true });
  res.json({ success: true, message: 'Logged out successfully' });
};

// @desc  Get currently logged-in user
// @route GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc  Update profile fields
// @route PUT /api/auth/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name', 'headline', 'bio', 'location', 'phone', 'skills',
      'linkedin', 'github', 'portfolio', 'education', 'experience',
      'companyName', 'companyWebsite', 'companyDescription', 'industry',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc  Upload / replace resume (PDF) - also extracts text for ATS scoring
// @route POST /api/auth/resume
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF resume' });
    }

    const resumeText = await extractTextFromPDF(req.file.buffer);
    const { url, publicId } = await uploadBufferToCloudinary(req.file.buffer, 'internship-portal/resumes', 'raw');

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        resumeUrl: url,
        resumePublicId: publicId,
        resumeText,
        resumeFileName: req.file.originalname,
      },
      { new: true }
    );

    res.json({ success: true, message: 'Resume uploaded successfully', user });
  } catch (error) {
    next(error);
  }
};

// @desc  Upload avatar / company logo image
// @route POST /api/auth/avatar
exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image' });
    }
    const { url } = await uploadBufferToCloudinary(req.file.buffer, 'internship-portal/avatars', 'image');

    const field = req.user.role === 'employer' ? 'companyLogo' : 'avatar';
    const user = await User.findByIdAndUpdate(req.user._id, { [field]: url }, { new: true });

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};
