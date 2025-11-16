// src/controllers/chatController.js
const { getAIResponse } = require('../services/aiService');
const { getNextUserId, createUserLogFile } = require('../services/userService');
const { appendChatLog } = require('../services/logService');

// POST /api/register
async function registerUser(req, res) {
  const { fullName } = req.body;

  if (!fullName || typeof fullName !== 'string') {
    return res.status(400).json({ error: 'fullName es requerido' });
  }

  const trimmed = fullName.trim();
  if (!trimmed) {
    return res.status(400).json({ error: 'El nombre no puede estar vacío' });
  }

  const parts = trimmed.split(/\s+/);
  const firstName = parts[0];

  try {
    const userId = getNextUserId();
    createUserLogFile(firstName, userId, trimmed);

    return res.json({
      userId,
      firstName,
      fullName: trimmed,
    });
  } catch (err) {
    console.error('Error al registrar usuario:', err);
    return res.status(500).json({ error: 'No se pudo registrar el usuario' });
  }
}

// POST /api/chat
async function handleChat(req, res) {
  const { message, mode, user } = req.body;

  if (!message || !mode) {
    return res.status(400).json({ error: 'message y mode son requeridos' });
  }

  if (
    !user ||
    typeof user !== 'object' ||
    !user.userId ||
    !user.firstName ||
    !user.fullName
  ) {
    return res
      .status(400)
      .json({ error: 'Información de usuario incompleta o no enviada' });
  }

  try {
    const aiText = await getAIResponse(mode, message);

    // Guardar en el archivo de texto del usuario
    appendChatLog({
      fullName: user.fullName,
      firstName: user.firstName,
      userId: user.userId,
      userMessage: message,
      aiResponse: aiText,
    });

    res.json({ response: aiText });
  } catch (error) {
    console.error('Error en handleChat:', error.message);
    res.status(500).json({
      error: 'Ocurrió un error al procesar la solicitud con la IA',
    });
  }
}

module.exports = { handleChat, registerUser };
