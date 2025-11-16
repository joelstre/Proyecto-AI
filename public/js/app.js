// public/js/app.js
document.addEventListener('DOMContentLoaded', () => {
  const chatEl = document.getElementById('chat');
  const messageInput = document.getElementById('messageInput');
  const sendBtn = document.getElementById('sendBtn');
  const modeSelect = document.getElementById('mode');
  const statusEl = document.getElementById('status');

  const userOverlay = document.getElementById('userOverlay');
  const fullNameInput = document.getElementById('fullNameInput');
  const startBtn = document.getElementById('startBtn');
  const overlayError = document.getElementById('overlayError');

  let currentUser = null;

  // Eventos overlay de usuario
  startBtn.addEventListener('click', registerUser);
  fullNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      registerUser();
    }
  });

  // Eventos del chat
  sendBtn.addEventListener('click', sendMessage);
  messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  function appendMessage(text, type) {
    const msg = document.createElement('div');
    msg.classList.add('message', type);
    msg.textContent = text;
    chatEl.appendChild(msg);
    chatEl.scrollTop = chatEl.scrollHeight;
  }

  function setStatus(text) {
    statusEl.textContent = text || '';
  }

  async function registerUser() {
    const fullName = fullNameInput.value.trim();
    overlayError.textContent = '';

    if (!fullName) {
      overlayError.textContent = 'Por favor, ingresa tu nombre y apellido.';
      return;
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName }),
      });

      const data = await res.json();

      if (!res.ok) {
        overlayError.textContent =
          data.error || 'No se pudo registrar el usuario.';
        return;
      }

      currentUser = {
        fullName: data.fullName,
        firstName: data.firstName,
        userId: data.userId,
      };

      userOverlay.style.display = 'none';

      appendMessage(
        `Hola ${currentUser.firstName} (ID: ${currentUser.userId}). ¿En qué te ayudo hoy?`,
        'ai',
      );
    } catch (err) {
      console.error(err);
      overlayError.textContent =
        'Error de conexión al registrar el usuario. Intenta de nuevo.';
    }
  }

  async function sendMessage() {
    if (!currentUser) {
      alert('Primero debes ingresar tu nombre y apellido.');
      return;
    }

    const text = messageInput.value.trim();
    const mode = modeSelect.value;

    if (!text) return;

    // Mostrar mensaje del usuario
    appendMessage(text, 'user');
    messageInput.value = '';

    // Mostrar estado "pensando"
    setStatus('El asistente está pensando...');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          mode,
          user: currentUser,
        }),
      });

      if (!res.ok) {
        appendMessage('Error al contactar el servidor.', 'ai');
        setStatus('');
        return;
      }

      const data = await res.json();

      if (data.response) {
        appendMessage(data.response, 'ai');
      } else if (data.error) {
        appendMessage(`Error: ${data.error}`, 'ai');
      } else {
        appendMessage('No se recibió respuesta de la IA.', 'ai');
      }
    } catch (err) {
      console.error(err);
      appendMessage('Se produjo un error inesperado.', 'ai');
    } finally {
      setStatus('');
    }
  }
});
