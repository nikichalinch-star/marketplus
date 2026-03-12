/**
 * Страница чата с поддержкой
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth()) return;

  const messagesContainer = document.getElementById('chat-messages');
  const messageInput = document.getElementById('message-input');
  const sendBtn = document.getElementById('send-btn');
  const chatForm = document.getElementById('chat-form');

  let socket = null;
  const user = auth.getUser();

  // Загружаем историю сообщений
  async function loadMessages() {
    try {
      const { messages } = await api.chat.getMessages();
      renderMessages(messages);
    } catch (err) {
      if (messagesContainer) {
        messagesContainer.innerHTML = '<p class="text-muted text-center">Начните диалог с поддержкой</p>';
      }
    }
  }

  function renderMessages(messages) {
    if (!messagesContainer) return;

    if (!messages.length) {
      messagesContainer.innerHTML = '<p class="text-muted text-center" style="padding:2rem">Напишите нам — мы ответим в ближайшее время</p>';
      return;
    }

    messagesContainer.innerHTML = messages.map((msg) => {
      const isOwn = msg.sender_id === user.id;
      return `
        <div class="chat-message ${isOwn ? 'own' : 'other'}">
          ${!isOwn ? `<div style="font-size:0.7rem;font-weight:600;margin-bottom:4px;opacity:0.7">Поддержка</div>` : ''}
          <div>${utils.escapeHtml(msg.message)}</div>
          <div class="message-time">${utils.formatDateTime(msg.created_at)}</div>
        </div>
      `;
    }).join('');

    // Прокручиваем вниз
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function appendMessage(msg) {
    if (!messagesContainer) return;

    const isOwn = msg.sender_id === user.id;
    const el = document.createElement('div');
    el.className = `chat-message ${isOwn ? 'own' : 'other'}`;
    el.innerHTML = `
      ${!isOwn ? `<div style="font-size:0.7rem;font-weight:600;margin-bottom:4px;opacity:0.7">Поддержка</div>` : ''}
      <div>${utils.escapeHtml(msg.message)}</div>
      <div class="message-time">${utils.formatDateTime(msg.created_at)}</div>
    `;

    // Убираем заглушку если есть
    const placeholder = messagesContainer.querySelector('p');
    if (placeholder) placeholder.remove();

    messagesContainer.appendChild(el);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Подключаем Socket.IO
  function connectSocket() {
    const token = auth.getToken();
    if (!token) return;

    // Socket.IO клиент подключается к тому же серверу
    socket = io({ auth: { token } });

    socket.on('connect', () => {
      console.log('[Chat] Подключён к серверу');
    });

    socket.on('new_message', (msg) => {
      appendMessage(msg);
    });

    socket.on('error', (err) => {
      notifications.error(err.message || 'Ошибка чата');
    });

    socket.on('disconnect', () => {
      console.log('[Chat] Отключён от сервера');
    });
  }

  function sendMessage() {
    const text = messageInput?.value.trim();
    if (!text || !socket) return;

    socket.emit('send_message', { message: text });
    messageInput.value = '';
    messageInput.focus();
  }

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendMessage();
    });
  }

  if (sendBtn) {
    sendBtn.addEventListener('click', sendMessage);
  }

  if (messageInput) {
    messageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
  }

  await loadMessages();
  connectSocket();
});
