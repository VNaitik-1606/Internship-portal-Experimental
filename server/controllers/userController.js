const User = require('../models/User');
const Internship = require('../models/Internship');

// @desc  Get public profile of a user (student portfolio / employer company page)
// @route GET /api/users/:id
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      '-resumeText -resumePublicId -savedInternships'
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc  Toggle save/unsave an internship for a student
// @route PUT /api/users/save-internship/:internshipId
exports.toggleSaveInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    const user = await User.findById(req.user._id);
    const alreadySaved = user.savedInternships.some((id) => id.toString() === internship._id.toString());

    if (alreadySaved) {
      user.savedInternships = user.savedInternships.filter((id) => id.toString() !== internship._id.toString());
    } else {
      user.savedInternships.push(internship._id);
    }
    await user.save();

    res.json({ success: true, saved: !alreadySaved, savedInternships: user.savedInternships });
  } catch (error) {
    next(error);
  }
};

// @desc  Get the logged-in student's saved internships
// @route GET /api/users/saved-internships
exports.getSavedInternships = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('savedInternships');
    res.json({ success: true, internships: user.savedInternships });
  } catch (error) {
    next(error);
  }
};
