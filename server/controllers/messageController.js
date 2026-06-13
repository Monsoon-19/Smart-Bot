const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const UserSettings = require('../models/UserSettings');
const aiProviderService = require('../services/aiProviderService');
const titleService = require('../services/titleService');
const usageService = require('../services/usageService');

// Track active abort controllers by conversation
const activeStreams = new Map();

/**
 * GET /api/messages/:conversationId
 */
const getMessages = async (req, res, next) => {
  try {
    // Verify conversation belongs to user
    const conversation = await Conversation.findOne({
      _id: req.params.conversationId,
      userId: req.user._id,
    });
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const messages = await Message.find({ conversationId: req.params.conversationId })
      .sort({ timestamp: 1 })
      .lean();

    res.json(messages);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/messages
 * Sends a user message and streams AI response via SSE
 */
const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, content, attachments = [] } = req.body;

    // Verify conversation
    let conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user._id,
      isDeleted: false,
    });

    if (!conversation) {
      // Auto-create conversation
      conversation = await Conversation.create({
        userId: req.user._id,
        title: 'New Chat',
      });
    }

    // Save user message
    const userMessage = await Message.create({
      conversationId: conversation._id,
      role: 'user',
      content,
      attachments,
    });

    // Get all conversation messages for context
    const allMessages = await Message.find({ conversationId: conversation._id })
      .sort({ timestamp: 1 })
      .lean();

    const messageHistory = allMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // Get user settings
    const settings = await UserSettings.findOne({ userId: req.user._id });
    const options = {
      model: settings?.selectedModel || process.env.GEMINI_MODEL || process.env.OPENAI_MODEL || 'gemini-2.5-flash',
      temperature: settings?.temperature ?? 0.7,
      maxTokens: settings?.maxTokens || 4096,
    };

    // Set up SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // Send conversation ID for auto-created conversations
    res.write(`data: ${JSON.stringify({ type: 'meta', conversationId: conversation._id, userMessageId: userMessage._id })}\n\n`);

    // Create abort controller for stream cancellation
    const abortController = new AbortController();
    activeStreams.set(conversation._id.toString(), abortController);

    // Handle client disconnect
    req.on('close', () => {
      abortController.abort();
      activeStreams.delete(conversation._id.toString());
    });

    let fullResponse = '';
    let promptTokens = 0;
    let completionTokens = 0;

    try {
      const stream = await aiProviderService.generateResponse(
        messageHistory,
        options,
        abortController.signal,
      );

      for await (const event of stream) {
        if (abortController.signal.aborted) break;

        // Handle different event types from the Responses API
        if (event.type === 'response.output_text.delta') {
          const text = event.delta || '';
          fullResponse += text;
          res.write(`data: ${JSON.stringify({ type: 'content', content: text })}\n\n`);
        } else if (event.type === 'response.completed') {
          // Extract usage info if available
          if (event.response?.usage) {
            promptTokens = event.response.usage.input_tokens || 0;
            completionTokens = event.response.usage.output_tokens || 0;
          }
        }
      }
    } catch (streamError) {
      if (streamError.name === 'AbortError') {
        res.write(`data: ${JSON.stringify({ type: 'stopped' })}\n\n`);
      } else {
        console.error('Stream error:', streamError.message);
        const errMsg = streamError.error?.message || streamError.message || 'Failed to generate response';
        res.write(`data: ${JSON.stringify({ type: 'error', message: errMsg })}\n\n`);
      }
    }

    activeStreams.delete(conversation._id.toString());

    // Save assistant message if we got a response
    if (fullResponse) {
      const assistantMessage = await Message.create({
        conversationId: conversation._id,
        role: 'assistant',
        content: fullResponse,
      });

      res.write(`data: ${JSON.stringify({ type: 'done', messageId: assistantMessage._id })}\n\n`);

      // Auto-generate title on first message
      if (allMessages.length <= 1) {
        const title = await titleService.generateTitle(content);
        await Conversation.findByIdAndUpdate(conversation._id, { title });
        res.write(`data: ${JSON.stringify({ type: 'title', title })}\n\n`);
      }

      // Track usage
      await usageService.trackUsage(req.user._id, promptTokens, completionTokens);
    }

    // Update conversation timestamp
    await Conversation.findByIdAndUpdate(conversation._id, { updatedAt: new Date() });

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    if (!res.headersSent) {
      next(error);
    }
  }
};

/**
 * PUT /api/messages/:id — Edit a message
 */
const editMessage = async (req, res, next) => {
  try {
    const { content } = req.body;
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Verify conversation belongs to user
    const conversation = await Conversation.findOne({
      _id: message.conversationId,
      userId: req.user._id,
    });
    if (!conversation) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Only user messages can be edited
    if (message.role !== 'user') {
      return res.status(400).json({ message: 'Only user messages can be edited' });
    }

    // Delete all subsequent messages (after edit point)
    await Message.deleteMany({
      conversationId: message.conversationId,
      timestamp: { $gt: message.timestamp },
    });

    // Update message
    message.content = content;
    message.editedAt = new Date();
    await message.save();

    res.json(message);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/messages/:id/regenerate — Regenerate AI response from a message
 */
const regenerateFromMessage = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const conversation = await Conversation.findOne({
      _id: message.conversationId,
      userId: req.user._id,
    });
    if (!conversation) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Delete assistant messages after the target message
    await Message.deleteMany({
      conversationId: message.conversationId,
      timestamp: { $gt: message.timestamp },
    });

    // Get messages up to and including this one
    const allMessages = await Message.find({
      conversationId: message.conversationId,
      timestamp: { $lte: message.timestamp },
    }).sort({ timestamp: 1 }).lean();

    const messageHistory = allMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const settings = await UserSettings.findOne({ userId: req.user._id });
    const options = {
      model: settings?.selectedModel || process.env.GEMINI_MODEL || process.env.OPENAI_MODEL || 'gemini-2.5-flash',
      temperature: settings?.temperature ?? 0.7,
      maxTokens: settings?.maxTokens || 4096,
    };

    // Set up SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const abortController = new AbortController();
    activeStreams.set(conversation._id.toString(), abortController);

    req.on('close', () => {
      abortController.abort();
      activeStreams.delete(conversation._id.toString());
    });

    let fullResponse = '';
    let promptTokens = 0;
    let completionTokens = 0;

    try {
      const stream = await aiProviderService.generateResponse(
        messageHistory,
        options,
        abortController.signal,
      );

      for await (const event of stream) {
        if (abortController.signal.aborted) break;

        if (event.type === 'response.output_text.delta') {
          const text = event.delta || '';
          fullResponse += text;
          res.write(`data: ${JSON.stringify({ type: 'content', content: text })}\n\n`);
        } else if (event.type === 'response.completed') {
          if (event.response?.usage) {
            promptTokens = event.response.usage.input_tokens || 0;
            completionTokens = event.response.usage.output_tokens || 0;
          }
        }
      }
    } catch (streamError) {
      if (streamError.name === 'AbortError') {
        res.write(`data: ${JSON.stringify({ type: 'stopped' })}\n\n`);
      } else {
        res.write(`data: ${JSON.stringify({ type: 'error', message: 'Failed to regenerate response' })}\n\n`);
      }
    }

    activeStreams.delete(conversation._id.toString());

    if (fullResponse) {
      const assistantMessage = await Message.create({
        conversationId: conversation._id,
        role: 'assistant',
        content: fullResponse,
      });

      res.write(`data: ${JSON.stringify({ type: 'done', messageId: assistantMessage._id })}\n\n`);
      await usageService.trackUsage(req.user._id, promptTokens, completionTokens);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    if (!res.headersSent) {
      next(error);
    }
  }
};

/**
 * DELETE /api/messages/:id
 */
const deleteMessage = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const conversation = await Conversation.findOne({
      _id: message.conversationId,
      userId: req.user._id,
    });
    if (!conversation) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMessages, sendMessage, editMessage, regenerateFromMessage, deleteMessage };
