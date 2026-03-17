const express = require('express');
const router = express.Router();
const {
  getMessages,
  sendMessage,
  deleteMessage,
} = require('../controllers/messageController');

router.get('/:chatId',  getMessages);
router.post('/',        sendMessage);
router.delete('/:id',   deleteMessage);

module.exports = router;
