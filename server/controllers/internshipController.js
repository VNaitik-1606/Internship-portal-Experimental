const Internship = require('../models/Internship');
const Application = require('../models/Application');

// @desc  Create a new internship posting (employer only)
// @route POST /api/internships
exports.createInternship = async (req, res, next) => {
  try {
    const payload = { ...req.body, employer: req.user._id };
    if (!payload.companyName) payload.companyName = req.user.companyName || req.user.name;
    if (!payload.companyLogo) payload.companyLogo = req.user.companyLogo || '';

    const internship = await Internship.create(payload);
    res.status(201).json({ success: true, internship });
  } catch (error) {
    next(error);
  }
};

// @desc  List/search/filter internships (public)
// @route GET /api/internships
exports.getInternships = async (req, res, next) => {
  try {
    const {
      search, location, workMode, category, type,
      minStipend, maxStipend, page = 1, limit = 10, sort = '-createdAt',
    } = req.query;

    const query = { status: 'Open' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { skillsRequired: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (location) query.location = { $regex: location, $options: 'i' };
    if (workMode) query.workMode = workMode;
    if (category) query.category = { $regex: category, $options: 'i' };
    if (type) query.type = type;
    if (minStipend || maxStipend) {
      query.stipend = {};
      if (minStipend) query.stipend.$gte = Number(minStipend);
      if (maxStipend) query.stipend.$lte = Number(maxStipend);
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Number(limit));

    const [internships, total] = await Promise.all([
      Internship.find(query)
        .sort(sort)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .populate('employer', 'name companyName companyLogo'),
      Internship.countDocuments(query),
    ]);

    res.json({
      success: true,
      internships,
      pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) || 1 },
    });
  } catch (error) {
    next(error);
  }
};

// @desc  Get single internship by id
// @route GET /api/internships/:id
exports.getInternshipById = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id).populate(
      'employer',
      'name companyName companyLogo companyWebsite companyDescription industry'
    );
    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }
    res.json({ success: true, internship });
  } catch (error) {
    next(error);
  }
};

// @desc  Update internship (owner employer only)
// @route PUT /api/internships/:id
exports.updateInternship = async (req, res, next) => {
  try {
    let internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    if (internship.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this internship' });
    }

    internship = await Internship.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, internship });
  } catch (error) {
    next(error);
  }
};

// @desc  Delete internship (owner employer only)
// @route DELETE /api/internships/:id
exports.deleteInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    if (internship.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this internship' });
    }

    await Application.deleteMany({ internship: internship._id });
    await internship.deleteOne();

    res.json({ success: true, message: 'Internship deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc  Get internships posted by the logged-in employer
// @route GET /api/internships/employer/mine
exports.getMyPostedInternships = async (req, res, next) => {
  try {
    const internships = await Internship.find({ employer: req.user._id }).sort('-createdAt');
    res.json({ success: true, internships });
  } catch (error) {
    next(error);
  }
};
