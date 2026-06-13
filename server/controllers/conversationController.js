const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

/**
 * GET /api/conversations?page=1&limit=20&search=
 */
const getConversations = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const query = { userId: req.user._id, isDeleted: false };
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const [conversations, totalCount] = await Promise.all([
      Conversation.find(query)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Conversation.countDocuments(query),
    ]);

    res.json({
      conversations,
      totalPages: Math.ceil(totalCount / limit),
      totalCount,
      currentPage: page,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/conversations
 */
const createConversation = async (req, res, next) => {
  try {
    const { title } = req.body;
    const conversation = await Conversation.create({
      userId: req.user._id,
      title: title || 'New Chat',
    });
    res.status(201).json(conversation);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/conversations/:id
 */
const updateConversation = async (req, res, next) => {
  try {
    const { title } = req.body;
    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title },
      { new: true },
    );
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    res.json(conversation);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/conversations/:id (soft delete)
 */
const deleteConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isDeleted: true, deletedAt: new Date() },
      { new: true },
    );
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    res.json({ message: 'Conversation deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/conversations/:id/restore
 */
const restoreConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, isDeleted: true },
      { isDeleted: false, deletedAt: null },
      { new: true },
    );
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    res.json(conversation);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/conversations/:id/permanent
 */
const permanentDeleteConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    // Also delete all messages
    await Message.deleteMany({ conversationId: req.params.id });
    res.json({ message: 'Conversation permanently deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/conversations (soft delete all)
 */
const deleteAllConversations = async (req, res, next) => {
  try {
    await Conversation.updateMany(
      { userId: req.user._id, isDeleted: false },
      { isDeleted: true, deletedAt: new Date() },
    );
    res.json({ message: 'All conversations deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getConversations,
  createConversation,
  updateConversation,
  deleteConversation,
  restoreConversation,
  permanentDeleteConversation,
  deleteAllConversations,
};
