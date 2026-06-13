const usageService = require('../services/usageService');

const getUsage = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const usage = await usageService.getUsage(req.user._id, days);
    res.json(usage);
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsage };
