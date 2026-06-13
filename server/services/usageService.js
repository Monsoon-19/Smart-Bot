const UsageStats = require('../models/UsageStats');

/**
 * Track OpenAI API usage (daily upsert per user)
 */
const trackUsage = async (userId, promptTokens = 0, completionTokens = 0) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  try {
    await UsageStats.findOneAndUpdate(
      { userId, date: today },
      {
        $inc: {
          promptTokens,
          completionTokens,
          totalTokens: promptTokens + completionTokens,
          requestCount: 1,
        },
        $setOnInsert: { userId, date: today },
      },
      { upsert: true, new: true },
    );
  } catch (error) {
    console.error('Usage tracking failed:', error.message);
    // Non-critical: don't throw, just log
  }
};

/**
 * Get usage stats for a user
 * @param {string} userId
 * @param {number} days - Number of days to look back (default 30)
 */
const getUsage = async (userId, days = 30) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  const stats = await UsageStats.find({
    userId,
    date: { $gte: startDate },
  }).sort({ date: -1 });

  const totals = stats.reduce(
    (acc, stat) => ({
      promptTokens: acc.promptTokens + stat.promptTokens,
      completionTokens: acc.completionTokens + stat.completionTokens,
      totalTokens: acc.totalTokens + stat.totalTokens,
      requestCount: acc.requestCount + stat.requestCount,
    }),
    { promptTokens: 0, completionTokens: 0, totalTokens: 0, requestCount: 0 },
  );

  return { daily: stats, totals };
};

module.exports = { trackUsage, getUsage };
