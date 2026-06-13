const aiProviderService = require('./aiProviderService');

/**
 * Title generation service with fallback
 * @param {string} firstMessage - The first user message
 * @returns {Promise<string>} Generated or fallback title
 */
const generateTitle = async (firstMessage) => {
  try {
    const title = await aiProviderService.generateTitle(firstMessage);
    return title || firstMessage.slice(0, 50);
  } catch (error) {
    console.error('Title service fallback triggered:', error.message);
    // Fallback: first 50 characters
    return firstMessage.slice(0, 50);
  }
};

module.exports = { generateTitle };
