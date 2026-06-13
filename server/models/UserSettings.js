const mongoose = require('mongoose');

const userSettingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  selectedModel: {
    type: String,
    default: process.env.GEMINI_MODEL || process.env.OPENAI_MODEL || 'gemini-2.5-flash',
  },
  temperature: {
    type: Number,
    default: 0.7,
    min: 0,
    max: 2,
  },
  maxTokens: {
    type: Number,
    default: 4096,
    min: 100,
    max: 128000,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('UserSettings', userSettingsSchema);
