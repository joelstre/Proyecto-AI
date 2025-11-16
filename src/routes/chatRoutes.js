// src/routes/chatRoutes.js
const express = require('express');
const router = express.Router();
const { handleChat, registerUser } = require('../controllers/chatController');

// registro de usuario
router.post('/register', registerUser);

// chat
router.post('/chat', handleChat);

module.exports = router;
