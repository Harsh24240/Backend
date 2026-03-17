const Chat = require('../models/Chat');
const Message = require('../models/Message');

// GET /chats
// Returns all chats, each with a lastMessage preview and unread count
const getAllChats = async (req, res) => {
  try {
    const chats = await Chat.find().sort({ updatedAt: -1 }).lean();

    // Attach lastMessage + unreadCount to each chat
    const enriched = await Promise.all(
      chats.map(async (chat) => {
        const lastMessage = await Message.findOne({ chatId: chat._id })
          .sort({ createdAt: -1 })
          .lean();

        const unread = await Message.countDocuments({
          chatId: chat._id,
          sender: { $ne: 'me' },
          read: false,
        });

        return {
          ...chat,
          lastMessage: lastMessage
            ? {
                text: lastMessage.text,
                sender: lastMessage.sender,
                time: new Date(lastMessage.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              }
            : null,
          unread,
        };
      })
    );

    res.json({ success: true, data: enriched });
  } catch (err) {
    console.error('getAllChats error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch chats' });
  }
};

// GET /chats/:id
// Returns a single chat by ID
const getChatById = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id).lean();
    if (!chat) {
      return res.status(404).json({ success: false, error: 'Chat not found' });
    }
    res.json({ success: true, data: chat });
  } catch (err) {
    console.error('getChatById error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch chat' });
  }
};

// POST /chats
// Create a new chat
const createChat = async (req, res) => {
  try {
    const { name, platform, avatar, avatarColor, isGroup } = req.body;

    if (!name || !platform) {
      return res
        .status(400)
        .json({ success: false, error: 'name and platform are required' });
    }

    const chat = await Chat.create({ name, platform, avatar, avatarColor, isGroup });
    res.status(201).json({ success: true, data: chat });
  } catch (err) {
    console.error('createChat error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to create chat' });
  }
};

module.exports = { getAllChats, getChatById, createChat };
