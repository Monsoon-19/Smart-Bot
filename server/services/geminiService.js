const { GoogleGenAI } = require('@google/genai');

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Generate a streaming response using Google Gemini API
 * @param {Array} messages - Array of { role, content } objects
 * @param {Object} options - { model, temperature, maxTokens }
 * @param {AbortSignal} signal - For stream cancellation
 * @returns {AsyncIterable} Gemini response stream
 */
const generateResponse = async (messages, options = {}, signal = null) => {
  const model = options.model || DEFAULT_MODEL;
  const temperature = options.temperature ?? 0.7;
  const maxTokens = options.maxTokens || 8192;

  // Convert messages to Gemini format
  // Gemini uses 'user' and 'model' roles (not 'assistant')
  // System messages go into systemInstruction
  const systemMessages = messages.filter((m) => m.role === 'system');
  const chatMessages = messages.filter((m) => m.role !== 'system');

  const contents = chatMessages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  const config = {
    temperature,
    maxOutputTokens: maxTokens,
  };

  if (systemMessages.length > 0) {
    config.systemInstruction = systemMessages.map((m) => m.content).join('\n');
  }

  const responseStream = await ai.models.generateContentStream({
    model,
    contents,
    config,
  });

  // Wrap in an async generator that emits events matching our expected format
  // and supports abort signal
  async function* streamAdapter() {
    try {
      let totalText = '';
      for await (const chunk of responseStream) {
        // Check abort signal
        if (signal?.aborted) {
          throw new DOMException('The operation was aborted.', 'AbortError');
        }

        const text = chunk.text || '';
        if (text) {
          totalText += text;
          yield {
            type: 'response.output_text.delta',
            delta: text,
          };
        }
      }

      // Emit completed event with usage info
      // Gemini provides usage metadata at the end
      const usage = responseStream.usageMetadata || {};
      yield {
        type: 'response.completed',
        response: {
          usage: {
            input_tokens: usage.promptTokenCount || 0,
            output_tokens: usage.candidatesTokenCount || 0,
          },
        },
      };
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw error;
    }
  }

  return streamAdapter();
};

/**
 * Generate a conversation title from the first message
 * @param {string} firstMessage - First user message content
 * @returns {Promise<string>} Short title (5-7 words)
 */
const generateTitle = async (firstMessage) => {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: `Generate a short, concise title (5-7 words max) for a conversation that starts with the following message. Return only the title, no quotes or punctuation at the end.\n\nMessage: ${firstMessage}`,
      config: {
        temperature: 0.5,
        maxOutputTokens: 30,
      },
    });

    const title = response.text?.trim();
    return title || firstMessage.slice(0, 50);
  } catch (error) {
    console.error('Gemini title generation failed:', error.message);
    return firstMessage.slice(0, 50);
  }
};

module.exports = { generateResponse, generateTitle };
