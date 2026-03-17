require('dotenv').config();

const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const cors       = require('cors');

const connectDB      = require('./config/db');
const chatRoutes     = require('./routes/chatRoutes');
const messageRoutes  = require('./routes/messageRoutes');
const errorHandler   = require('./middleware/errorHandler');

// ─── Connect to MongoDB ────────────────────────────────────────────────────
connectDB();

// ─── Express app ──────────────────────────────────────────────────────────
const app    = express();
const server = http.createServer(app);

// ─── Socket.IO ────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Make io accessible inside controllers via req.app.get('io')
app.set('io', io);

io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  // Client joins a room per chat
  socket.on('join_chat', (chatId) => {
    socket.join(chatId);
    console.log(`   ↳ joined room: ${chatId}`);
  });

  // Client leaves a chat room
  socket.on('leave_chat', (chatId) => {
    socket.leave(chatId);
    console.log(`   ↳ left room: ${chatId}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Socket disconnected: ${socket.id}`);
  });
});

// ─── Middleware ────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ─── Routes ───────────────────────────────────────────────────────────────
app.use('/chats',    chatRoutes);
app.use('/messages', messageRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// Central error handler (must be last)
app.use(errorHandler);

// ─── Start server ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 Beeper backend running on http://localhost:${PORT}`);
  console.log(`   Health check → http://localhost:${PORT}/health`);
  console.log(`   Chats API    → http://localhost:${PORT}/chats`);
  console.log(`   Messages API → http://localhost:${PORT}/messages/:chatId\n`);
});
