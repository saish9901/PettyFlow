const CompanySettings = require('../models/CompanySettings');

// Helper: get or create settings for the logged-in admin
const getOrCreate = async (userId) => {
  let settings = await CompanySettings.findOne({ userId });
  if (!settings) settings = await CompanySettings.create({ userId });
  return settings;
};

// @desc    Get company settings
// @route   GET /api/company-settings
const getSettings = async (req, res) => {
  try {
    const settings = await getOrCreate(req.user._id);
    res.json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update company settings
// @route   PUT /api/company-settings
const updateSettings = async (req, res) => {
  try {
    const {
      salaryDay,
      workingDaysPerMonth,
      workingHoursPerDay,
      taxPercentage,
      pfPercentage,
      professionalTax,
      otherDeductions,
    } = req.body;

    // Validate salaryDay
    if (salaryDay !== undefined && (salaryDay < 1 || salaryDay > 31)) {
      return res.status(400).json({ success: false, message: 'Salary day must be between 1 and 31' });
    }

    const settings = await CompanySettings.findOneAndUpdate(
      { userId: req.user._id },
      {
        ...(salaryDay           !== undefined && { salaryDay }),
        ...(workingDaysPerMonth !== undefined && { workingDaysPerMonth }),
        ...(workingHoursPerDay  !== undefined && { workingHoursPerDay }),
        ...(taxPercentage       !== undefined && { taxPercentage }),
        ...(pfPercentage        !== undefined && { pfPercentage }),
        ...(professionalTax     !== undefined && { professionalTax }),
        ...(otherDeductions     !== undefined && { otherDeductions }),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ success: true, data: settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getSettings, updateSettings };
