const mongoose = require('mongoose');

const PLATFORMS = ['whatsapp', 'telegram', 'instagram', 'slack'];

const chatSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    platform: {
      type: String,
      enum: PLATFORMS,
      required: true,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    avatar: {
      type: String,
      default: '',
    },
    avatarColor: {
      type: String,
      default: '#22c55e',
    },
    isGroup: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Chat', chatSchema);
