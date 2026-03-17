# Beeper Backend

A clean, minimal Express + MongoDB backend for the Beeper unified messaging prototype.

---

## Tech Stack

- **Node.js** + **Express.js** — REST API
- **MongoDB** + **Mongoose** — data models and persistence
- **Socket.IO** — real-time message delivery
- **dotenv** — environment config

---

## Quick Start

### 1. Install dependencies

```bash
cd beeper-backend
npm install
```

### 2. Start MongoDB

**macOS (Homebrew)**
```bash
brew services start mongodb-community
```

**Ubuntu / Debian**
```bash
sudo systemctl start mongod
```

**Windows**
```bash
net start MongoDB
```

**Or use MongoDB Atlas** — replace `MONGO_URI` in `.env` with your connection string.

### 3. Configure environment

The `.env` file is pre-filled with defaults:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/beeper
CLIENT_URL=http://localhost:3000
```

Edit as needed.

### 4. Seed the database

```bash
npm run seed
```

This wipes and repopulates the DB with 5 chats and ~25 messages across WhatsApp, Telegram, Instagram, and Slack.

### 5. Start the server

```bash
# Production
npm start

# Development (auto-restart on changes)
npm run dev
```

The server starts at **http://localhost:5000**

---

## API Reference

### Health check
```
GET /health
```

### Chats

| Method | Endpoint     | Description                         |
|--------|--------------|-------------------------------------|
| GET    | /chats       | All chats with lastMessage + unread |
| GET    | /chats/:id   | Single chat by ID                   |
| POST   | /chats       | Create a new chat                   |

**POST /chats — body**
```json
{
  "name": "Alice",
  "platform": "whatsapp",
  "avatar": "A",
  "avatarColor": "#FF6B6B"
}
```

### Messages

| Method | Endpoint            | Description                         |
|--------|---------------------|-------------------------------------|
| GET    | /messages/:chatId   | All messages for a chat             |
| POST   | /messages           | Send a new message                  |
| DELETE | /messages/:id       | Delete a message                    |

**POST /messages — body**
```json
{
  "chatId": "<ObjectId>",
  "text": "Hello!",
  "sender": "me"
}
```

---

## Socket.IO Events

Connect to `http://localhost:5000` with the Socket.IO client.

| Event (emit)    | Payload          | Description                   |
|-----------------|------------------|-------------------------------|
| `join_chat`     | `chatId` string  | Subscribe to a chat room      |
| `leave_chat`    | `chatId` string  | Unsubscribe from a chat room  |

| Event (receive) | Payload          | Description                   |
|-----------------|------------------|-------------------------------|
| `new_message`   | Message object   | Fired when any message is sent|

**Frontend usage (React)**
```js
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

// Join a chat room
socket.emit('join_chat', chatId);

// Listen for incoming messages
socket.on('new_message', (message) => {
  setMessages(prev => [...prev, message]);
});
```

---

## Project Structure

```
beeper-backend/
├── config/
│   └── db.js               # Mongoose connection
├── controllers/
│   ├── chatController.js   # Chat CRUD logic
│   └── messageController.js# Message send/fetch logic
├── middleware/
│   └── errorHandler.js     # Central error handler
├── models/
│   ├── User.js             # User schema
│   ├── Chat.js             # Chat schema
│   └── Message.js          # Message schema
├── routes/
│   ├── chatRoutes.js       # /chats routes
│   └── messageRoutes.js    # /messages routes
├── seed.js                 # DB seeder
├── server.js               # App entry point
├── .env                    # Environment variables
└── package.json
```

---

## Connecting to the React Frontend

In `beeper-clone/src/`, replace the static mock data calls with:

```js
// Fetch all chats
const res = await fetch('http://localhost:5000/chats');
const { data } = await res.json();

// Fetch messages for a chat
const res = await fetch(`http://localhost:5000/messages/${chatId}`);
const { data } = await res.json();

// Send a message
await fetch('http://localhost:5000/messages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ chatId, text }),
});
```
