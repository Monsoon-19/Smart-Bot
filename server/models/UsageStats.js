const mongoose = require('mongoose');

const usageStatsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  promptTokens: {
    type: Number,
    default: 0,
  },
  completionTokens: {
    type: Number,
    default: 0,
  },
  totalTokens: {
    type: Number,
    default: 0,
  },
  requestCount: {
    type: Number,
    default: 0,
  },
  date: {
    type: Date,
    required: true,
  },
});

// Compound unique index: one record per user per day
usageStatsSchema.index({ userId: 1, date: -1 }, { unique: true });

module.exports = mongoose.model('UsageStats', usageStatsSchema);
