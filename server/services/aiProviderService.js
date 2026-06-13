const openaiService = require('./openaiService');
const geminiService = require('./geminiService');

/**
 * AI Provider Abstraction Layer
 *
 * Routes all AI calls through a single interface.
 * Active provider is determined by AI_PROVIDER env var.
 *
 * Supported providers:
 *   - gemini (default, active)
 *   - openai (available)
 *   - claude (future)
 *
 * Adding a new provider:
 *   1. Create server/services/<provider>Service.js implementing { generateResponse, generateTitle }
 *   2. Add case to getProvider()
 *   3. Set AI_PROVIDER=<provider> in .env
 */

const getProvider = () => {
  const provider = process.env.AI_PROVIDER || 'gemini';

  switch (provider) {
    case 'gemini':
      return geminiService;

    case 'openai':
      return openaiService;

    case 'claude':
      throw new Error('Claude provider is not yet implemented. Set AI_PROVIDER=gemini or AI_PROVIDER=openai');

    default:
      throw new Error(`Unknown AI provider: ${provider}. Supported: gemini, openai, claude`);
  }
};

/**
 * Generate a streaming AI response
 * @param {Array} messages - Array of { role, content } message objects
 * @param {Object} options - { model, temperature, maxTokens }
 * @param {AbortSignal} signal - AbortController signal for cancellation
 * @returns {AsyncIterable} Stream of response chunks
 */
const generateResponse = async (messages, options = {}, signal = null) => {
  const provider = getProvider();
  return provider.generateResponse(messages, options, signal);
};

/**
 * Generate a conversation title from the first message
 * @param {string} firstMessage - The first user message
 * @returns {Promise<string>} Generated title
 */
const generateTitle = async (firstMessage) => {
  const provider = getProvider();
  return provider.generateTitle(firstMessage);
};

module.exports = { generateResponse, generateTitle };
