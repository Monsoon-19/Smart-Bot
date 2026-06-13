const { v4: uuidv4 } = require('uuid');
const SharedChat = require('../models/SharedChat');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

const createShare = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.conversationId,
      userId: req.user._id,
    });
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // Check if already shared
    let shared = await SharedChat.findOne({ conversationId: conversation._id });
    if (shared) {
      return res.json({ shareId: shared.shareId, shareUrl: `${process.env.CLIENT_URL}/share/${shared.shareId}` });
    }

    shared = await SharedChat.create({
      conversationId: conversation._id,
      shareId: uuidv4(),
    });

    res.status(201).json({ shareId: shared.shareId, shareUrl: `${process.env.CLIENT_URL}/share/${shared.shareId}` });
  } catch (error) {
    next(error);
  }
};

const getSharedChat = async (req, res, next) => {
  try {
    const shared = await SharedChat.findOne({ shareId: req.params.shareId });
    if (!shared) {
      return res.status(404).json({ message: 'Shared chat not found' });
    }

    if (shared.expiresAt && shared.expiresAt < new Date()) {
      return res.status(410).json({ message: 'This shared chat has expired' });
    }

    const conversation = await Conversation.findById(shared.conversationId).lean();
    const messages = await Message.find({ conversationId: shared.conversationId })
      .sort({ timestamp: 1 }).lean();

    res.json({ conversation, messages });
  } catch (error) {
    next(error);
  }
};

const deleteShare = async (req, res, next) => {
  try {
    const shared = await SharedChat.findOne({ shareId: req.params.shareId });
    if (!shared) {
      return res.status(404).json({ message: 'Shared chat not found' });
    }

    const conversation = await Conversation.findById(shared.conversationId);
    if (!conversation || conversation.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await SharedChat.deleteOne({ _id: shared._id });
    res.json({ message: 'Share link disabled' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createShare, getSharedChat, deleteShare };
