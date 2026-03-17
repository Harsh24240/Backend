const express = require('express');
const router = express.Router();
const {
  getAllChats,
  getChatById,
  createChat,
} = require('../controllers/chatController');

router.get('/',     getAllChats);
router.get('/:id',  getChatById);
router.post('/',    createChat);

module.exports = router;
