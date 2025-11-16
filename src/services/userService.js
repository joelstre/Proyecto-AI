// src/services/userService.js
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', '..', 'data');
const counterFile = path.join(dataDir, 'lastUserId.txt');

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function getNextUserId() {
  ensureDataDir();

  let lastId = -1;
  if (fs.existsSync(counterFile)) {
    const content = fs.readFileSync(counterFile, 'utf8').trim();
    if (content !== '') {
      const parsed = parseInt(content, 10);
      if (!isNaN(parsed)) {
        lastId = parsed;
      }
    }
  }

  const nextId = lastId + 1;
  fs.writeFileSync(counterFile, String(nextId), 'utf8');

  // ID de 5 dígitos con ceros a la izquierda: 00000, 00001, ...
  return nextId.toString().padStart(5, '0');
}

function createUserLogFile(firstName, userId, fullName) {
  ensureDataDir();
  const safeFirstName = firstName.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `${safeFirstName}_${userId}.txt`;
  const filePath = path.join(dataDir, fileName);

  const header = [
    `Usuario: ${fullName}`,
    `ID: ${userId}`,
    `Fecha de inicio: ${new Date().toISOString()}`,
    '',
    '===== Conversación =====',
    '',
  ].join('\n');

  fs.writeFileSync(filePath, header, 'utf8');
  return filePath;
}

function getUserLogFilePath(firstName, userId) {
  ensureDataDir();
  const safeFirstName = firstName.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `${safeFirstName}_${userId}.txt`;
  return path.join(dataDir, fileName);
}

module.exports = {
  getNextUserId,
  createUserLogFile,
  getUserLogFilePath,
};
