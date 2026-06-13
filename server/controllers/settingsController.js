const UserSettings = require('../models/UserSettings');

const getSettings = async (req, res, next) => {
  try {
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) {
      settings = await UserSettings.create({ userId: req.user._id });
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const { selectedModel, temperature, maxTokens } = req.body;
    const updateData = {};
    if (selectedModel !== undefined) updateData.selectedModel = selectedModel;
    if (temperature !== undefined) updateData.temperature = temperature;
    if (maxTokens !== undefined) updateData.maxTokens = maxTokens;

    const settings = await UserSettings.findOneAndUpdate(
      { userId: req.user._id },
      updateData,
      { new: true, upsert: true },
    );
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

module.exports = { getSettings, updateSettings };
