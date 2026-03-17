/**
 * seed.js — Wipes and repopulates the database with mock data.
 * Run with:  npm run seed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const User    = require('./models/User');
const Chat    = require('./models/Chat');
const Message = require('./models/Message');

// ─── Seed data ─────────────────────────────────────────────────────────────

const USERS = [
  { username: 'Priya Sharma',    email: 'priya@example.com',  avatarColor: '#FF6B6B' },
  { username: 'Arjun Dev',       email: 'arjun@example.com',  avatarColor: '#4ECDC4' },
  { username: 'Tanvi Kapoor',    email: 'tanvi@example.com',  avatarColor: '#A78BFA' },
  { username: 'Rohan Mehta',     email: 'rohan@example.com',  avatarColor: '#F59E0B' },
  { username: 'Aisha Mirza',     email: 'aisha@example.com',  avatarColor: '#34D399' },
  { username: 'Neha Singh',      email: 'neha@example.com',   avatarColor: '#06B6D4' },
];

// We build messages after users are created, so we use a factory function
const buildChats = (users) => {
  const [priya, arjun, tanvi, rohan, aisha, neha] = users;

  return [
    // ── Chat 1: WhatsApp — Priya ──────────────────────────────────────────
    {
      chat: {
        name: 'Priya Sharma',
        platform: 'whatsapp',
        avatar: 'PS',
        avatarColor: '#FF6B6B',
        participants: [priya._id],
        isGroup: false,
      },
      messages: [
        { sender: 'them', senderName: 'Priya Sharma', text: "Hey! Did you see the notes from yesterday's lecture? 👀" },
        { sender: 'me',   text: "Yeah I got them! Dr. Mehta went way too fast though 😅" },
        { sender: 'them', senderName: 'Priya Sharma', text: "Totally agree. Are you free to study together tonight?" },
        { sender: 'me',   text: "Absolutely! Library at 7?" },
        { sender: 'them', senderName: 'Priya Sharma', text: "Perfect, see you then! 📚" },
      ],
    },

    // ── Chat 2: Telegram — Dev Squad (group) ─────────────────────────────
    {
      chat: {
        name: 'Dev Squad 🛠',
        platform: 'telegram',
        avatar: 'DS',
        avatarColor: '#4ECDC4',
        participants: [arjun._id, tanvi._id],
        isGroup: true,
      },
      messages: [
        { sender: 'them', senderName: 'Arjun', text: "Has anyone pushed the API fix yet?" },
        { sender: 'me',   text: "Just merged it into main. Deploy should be up in 5." },
        { sender: 'them', senderName: 'Tanvi', text: "Nice work!! Tests passing? 🔥" },
        { sender: 'me',   text: "All green ✅ Finally." },
        { sender: 'them', senderName: 'Arjun', text: "You're a lifesaver honestly 🙏" },
        { sender: 'me',   text: "Haha it took way too long but we got there!" },
      ],
    },

    // ── Chat 3: Instagram — Rohan ─────────────────────────────────────────
    {
      chat: {
        name: 'Rohan Mehta',
        platform: 'instagram',
        avatar: 'RM',
        avatarColor: '#F59E0B',
        participants: [rohan._id],
        isGroup: false,
      },
      messages: [
        { sender: 'them', senderName: 'Rohan', text: "dude your reel got 10k views wtfff 😱" },
        { sender: 'me',   text: "NO WAY. Are you serious??" },
        { sender: 'them', senderName: 'Rohan', text: "dead serious check your notifications lol" },
        { sender: 'me',   text: "I'm literally shaking hahaha 😂" },
        { sender: 'them', senderName: 'Rohan', text: "post more bro you're going viral fr fr" },
      ],
    },

    // ── Chat 4: Telegram — Aisha ──────────────────────────────────────────
    {
      chat: {
        name: 'Aisha Mirza',
        platform: 'telegram',
        avatar: 'AM',
        avatarColor: '#34D399',
        participants: [aisha._id],
        isGroup: false,
      },
      messages: [
        { sender: 'them', senderName: 'Aisha', text: "Have you read 'Atomic Habits' yet?" },
        { sender: 'me',   text: "Started it last week! The 1% improvement concept is mind-blowing" },
        { sender: 'them', senderName: 'Aisha', text: "Right?? I've been tracking my habits since reading it 📊" },
        { sender: 'me',   text: "That's actually a great idea. What app do you use?" },
        { sender: 'them', senderName: 'Aisha', text: "Just Streaks. Super clean, you should try it!" },
      ],
    },

    // ── Chat 5: Slack — CS Project Team (group) ───────────────────────────
    {
      chat: {
        name: 'CS Project Team',
        platform: 'slack',
        avatar: 'CP',
        avatarColor: '#06B6D4',
        participants: [neha._id, arjun._id],
        isGroup: true,
      },
      messages: [
        { sender: 'them', senderName: 'Neha',   text: "Stand-up time! What did everyone work on yesterday?" },
        { sender: 'them', senderName: 'Arjun',  text: "I finished the database schema and started on auth 🔐" },
        { sender: 'me',   text: "Got the frontend routing done, working on UI components now" },
        { sender: 'them', senderName: 'Neha',   text: "Great progress! Let's aim for MVP by Thursday 🎯" },
        { sender: 'me',   text: "Thursday works for me 👍" },
      ],
    },
  ];
};

// ─── Main seeder ────────────────────────────────────────────────────────────

const seed = async () => {
  await connectDB();

  console.log('\n🌱 Starting database seed...\n');

  // Wipe existing data
  await User.deleteMany({});
  await Chat.deleteMany({});
  await Message.deleteMany({});
  console.log('🗑  Cleared Users, Chats, Messages');

  // Create users
  const users = await User.insertMany(USERS);
  console.log(`👤 Created ${users.length} users`);

  // Build and insert chats + messages
  const chatDefs = buildChats(users);
  let totalMessages = 0;

  for (const def of chatDefs) {
    const chat = await Chat.create(def.chat);

    // Space messages 2 minutes apart so ordering is deterministic
    const now = Date.now();
    const msgs = def.messages.map((m, i) => ({
      chatId: chat._id,
      sender: m.sender,
      senderName: m.senderName || '',
      text: m.text,
      read: true,
      createdAt: new Date(now - (def.messages.length - i) * 2 * 60 * 1000),
      updatedAt: new Date(now - (def.messages.length - i) * 2 * 60 * 1000),
    }));

    await Message.insertMany(msgs);
    totalMessages += msgs.length;
    console.log(`💬 Chat "${chat.name}" (${chat.platform}) — ${msgs.length} messages`);
  }

  console.log(`\n✅ Seed complete: ${chatDefs.length} chats, ${totalMessages} messages\n`);
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
