const openai = require('../config/openai');

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

/**
 * Generate a streaming response using OpenAI Responses API
 * @param {Array} messages - Array of { role, content } objects
 * @param {Object} options - { model, temperature, maxTokens }
 * @param {AbortSignal} signal - For stream cancellation
 * @returns {ReadableStream} OpenAI response stream
 */
const generateResponse = async (messages, options = {}, signal = null) => {
  const model = options.model || DEFAULT_MODEL;
  const temperature = options.temperature ?? 0.7;
  const maxTokens = options.maxTokens || 4096;

  // Build input from messages for the Responses API
  const input = messages.map((msg) => ({
    role: msg.role,
    content: msg.content,
  }));

  const response = await openai.responses.create(
    {
      model,
      input,
      temperature,
      max_output_tokens: maxTokens,
      stream: true,
    },
    { signal },
  );

  return response;
};

/**
 * Generate a conversation title from the first message
 * @param {string} firstMessage - First user message content
 * @returns {Promise<string>} Short title (5-7 words)
 */
const generateTitle = async (firstMessage) => {
  try {
    const response = await openai.responses.create({
      model: DEFAULT_MODEL,
      input: [
        {
          role: 'system',
          content: 'Generate a short, concise title (5-7 words max) for a conversation that starts with the following message. Return only the title, no quotes or punctuation at the end.',
        },
        {
          role: 'user',
          content: firstMessage,
        },
      ],
      temperature: 0.5,
      max_output_tokens: 30,
    });

    return response.output_text?.trim() || firstMessage.slice(0, 50);
  } catch (error) {
    console.error('Title generation failed:', error.message);
    // Fallback: first 50 characters of the message
    return firstMessage.slice(0, 50);
  }
};

module.exports = { generateResponse, generateTitle };
