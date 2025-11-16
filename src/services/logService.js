// src/services/logService.js
const fs = require('fs');
const { getUserLogFilePath } = require('./userService');

function appendChatLog({ fullName, firstName, userId, userMessage, aiResponse }) {
  const filePath = getUserLogFilePath(firstName, userId);
  const now = new Date().toISOString();

  const block = [
    `----- ${now} -----`,
    `Usuario (${fullName} - ${userId}):`,
    userMessage,
    '',
    'Asistente:',
    aiResponse,
    '',
    '',
  ].join('\n');

  fs.appendFile(filePath, block, (err) => {
    if (err) {
      console.error('Error al escribir en el log de chat:', err);
    }
  });
}

module.exports = { appendChatLog };
