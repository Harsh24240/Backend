const Message = require('../models/Message');
const Chat = require('../models/Chat');

// GET /messages/:chatId
// Returns all messages for a chat, oldest first
const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ success: false, error: 'Chat not found' });
    }

    const messages = await Message.find({ chatId }).sort({ createdAt: 1 }).lean();

    // Format timestamps for the frontend
    const formatted = messages.map((msg) => ({
      ...msg,
      time: new Date(msg.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));

    // Mark all their messages as read
    await Message.updateMany(
      { chatId, sender: { $ne: 'me' }, read: false },
      { $set: { read: true } }
    );

    res.json({ success: true, data: formatted });
  } catch (err) {
    console.error('getMessages error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch messages' });
  }
};

// POST /messages
// Send a new message — body: { chatId, text, sender?, senderName? }
const sendMessage = async (req, res) => {
  try {
    const { chatId, text, sender = 'me', senderName = '' } = req.body;

    if (!chatId || !text) {
      return res
        .status(400)
        .json({ success: false, error: 'chatId and text are required' });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ success: false, error: 'Chat not found' });
    }

    const message = await Message.create({ chatId, text, sender, senderName });

    // Touch the chat's updatedAt so it bubbles to the top of the list
    await Chat.findByIdAndUpdate(chatId, { updatedAt: new Date() });

    const payload = {
      ...message.toObject(),
      time: new Date(message.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    // Emit real-time event via Socket.IO (attached to req.app)
    const io = req.app.get('io');
    if (io) {
      io.to(chatId.toString()).emit('new_message', payload);
    }

    res.status(201).json({ success: true, data: payload });
  } catch (err) {
    console.error('sendMessage error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
};

// DELETE /messages/:id
// Delete a single message
const deleteMessage = async (req, res) => {
  try {
    const msg = await Message.findByIdAndDelete(req.params.id);
    if (!msg) {
      return res.status(404).json({ success: false, error: 'Message not found' });
    }
    res.json({ success: true, message: 'Message deleted' });
  } catch (err) {
    console.error('deleteMessage error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to delete message' });
  }
};

module.exports = { getMessages, sendMessage, deleteMessage };
