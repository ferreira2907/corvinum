// Adaptado das funções do chatbot original: chats, troca, envio e renderização.
// Cada chamada envia somente o histórico do projeto correspondente.
const STORAGE_KEY = 'corvinum.projects.v1';
const BRIEFING_FIELDS = ['Tipo de projeto','Objetivo','Localização','Tamanho aproximado','Usuários','Necessidades principais','Estilo','Orçamento','Prazo','Prioridades','Restrições','Acessibilidade','Preferências','Sustentabilidade','Observações'];
let chats = [];
let currentChatId;
const pendingChats = new Set();
const chatErrors = new Map();
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const tabsContainer = document.querySelector('.tabs');
const briefingDialog = document.getElementById('briefing-dialog');
let briefingChatId;

function saveChats() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ chats, currentChatId })); }
  catch { showError('Não foi possível salvar neste navegador. Mantenha a página aberta e baixe seu briefing.'); }
}
function loadChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.chats)) {
      chats = saved.chats.filter(chat => chat && typeof chat.id === 'string' && typeof chat.title === 'string' && Array.isArray(chat.messages)).map(chat => ({
        id: chat.id, title: chat.title,
        messages: chat.messages.filter(msg => msg && typeof msg.text === 'string' && ['user','bot'].includes(msg.sender)),
        briefing: chat.briefing && typeof chat.briefing === 'object' ? chat.briefing : {},
        draft: typeof chat.draft === 'string' ? chat.draft : ''
      }));
      currentChatId = chats.some(chat => chat.id === saved.currentChatId) ? saved.currentChatId : chats[0]?.id;
    }
  } catch { showError('O histórico salvo não pôde ser carregado. Você pode começar um novo projeto.'); }
  if (!chats.length) addChat();
  else { renderTabs(); renderMessages(); userInput.value = getCurrentChat().draft; }
}
function getCurrentChat() { return chats.find(chat => chat.id === currentChatId); }
function renderTabs() {
  tabsContainer.replaceChildren();
  chats.forEach(chat => {
    const tab = document.createElement('button');
    tab.className = `tab ${chat.id === currentChatId ? 'active' : ''}`;
    tab.textContent = chat.title;
    tab.title = chat.title;
    if (chat.id === currentChatId) tab.setAttribute('aria-current', 'page');
    tab.addEventListener('click', () => switchChat(chat.id));
    tabsContainer.appendChild(tab);
  });
}
function switchChat(chatId) {
  const previous = getCurrentChat();
  if (previous) previous.draft = userInput.value;
  currentChatId = chatId;
  userInput.value = getCurrentChat().draft || '';
  renderTabs(); renderMessages(); saveChats(); setSidebar(false);
}
function addChat() {
  const newId = crypto.randomUUID();
  chats.push({ id:newId, title:'Novo projeto', messages:[], briefing:{}, draft:'' });
  switchChat(newId);
  userInput.focus();
}
function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
// Suporte simples a formatação estilo Discord: **negrito**, *itálico*/_itálico_, ~~riscado~~, código entre crases e blocos de código.
function renderFormattedText(text) {
  const blockParts = text.split(/(```[\s\S]*?```)/g);
  return blockParts.map(part => {
    if (part.startsWith('```') && part.endsWith('```') && part.length >= 6) {
      let code = part.slice(3, -3).replace(/^[^\n]*\n/, '').replace(/\n$/, '');
      return '<pre><code>' + escapeHtml(code) + '</code></pre>';
    }
    const inlineParts = part.split(/(`[^`\n]+`)/g);
    return inlineParts.map(piece => {
      if (piece.startsWith('`') && piece.endsWith('`') && piece.length >= 2) {
        return '<code>' + escapeHtml(piece.slice(1, -1)) + '</code>';
      }
      return escapeHtml(piece)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>')
        .replace(/(?<!_)_([^_\n]+)_(?!_)/g, '<em>$1</em>')
        .replace(/~~([^~]+)~~/g, '<s>$1</s>');
    }).join('');
  }).join('');
}
function renderMessages() {
  const chat = getCurrentChat();
  document.getElementById('project-title').textContent = chat.title;
  document.getElementById('welcome').hidden = chat.messages.length > 0;
  chatMessages.replaceChildren();
  chat.messages.forEach(msg => {
    const element = document.createElement('div');
    element.className = `message ${msg.sender === 'user' ? 'user' : 'bot'}-message`;
    const label = document.createElement('span');
    label.className = 'message-label';
    label.textContent = msg.sender === 'user' ? 'VOCÊ' : 'CORVINUM';
    const body = document.createElement('span');
    body.className = 'message-body';
    body.innerHTML = renderFormattedText(msg.text);
    element.append(label, body);
    chatMessages.appendChild(element);
  });
  document.getElementById('loading').hidden = !pendingChats.has(chat.id);
  document.getElementById('send-button').disabled = pendingChats.has(chat.id);
  showError(chatErrors.get(chat.id) || '');
  document.getElementById('retry-button').hidden = !(chatErrors.has(chat.id) && chat.messages.at(-1)?.sender === 'user');
  const scroll = document.getElementById('chat-scroll');
  scroll.scrollTop = scroll.scrollHeight;
}
function showError(message) {
  const element = document.getElementById('chat-error');
  element.textContent = message;
  element.hidden = !message;
}
function hasApiKey() { return API_KEY.trim() && !API_KEY.includes('COLOQUE_SUA_CHAVE'); }

// Ponto único de integração: futuramente substitua por uma chamada ao backend.
// API REST oficial: https://docs.claude.com/en/api/messages
async function getBotResponse(project) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    // O parâmetro fallbacks só é suportado por alguns modelos (ex.: claude-opus-5).
    const supportsFallbacks = MODEL_NAME === 'claude-opus-5';
    const headers = {
      'Content-Type':'application/json',
      'x-api-key':API_KEY,
      'anthropic-version':'2023-06-01',
      'anthropic-dangerous-direct-browser-access':'true'
    };
    if (supportsFallbacks) headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method:'POST',
      headers,
      signal:controller.signal,
      body:JSON.stringify({
        model:MODEL_NAME,
        max_tokens:2048,
        system:SYSTEM_PROMPT,
        ...(supportsFallbacks ? {fallbacks:'default'} : {}),
        messages:project.messages.map(message => ({role:message.sender === 'user' ? 'user' : 'assistant',content:message.text}))
      })
    });
    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      const detail = errorBody?.error?.message;
      if (response.status === 401) throw new Error('Chave inválida. Confira API_KEY em js/config.js.' + (detail ? ` (${detail})` : ''));
      if (response.status === 400 || response.status === 403) throw new Error((detail || 'Não foi possível autorizar a chamada.') + ' Confira a chave, o saldo/billing e o modelo em js/config.js.');
      if (response.status === 429) throw new Error('O limite de uso da Claude API foi atingido. Aguarde e tente novamente.');
      if (response.status === 404) throw new Error('Modelo indisponível. Confira MODEL_NAME em js/config.js.');
      throw new Error('A Claude API está indisponível no momento.' + (detail ? ` (${detail})` : ' Tente novamente.'));
    }
    const result = await response.json();
    if (result.stop_reason === 'refusal') throw new Error('A resposta foi recusada pela Claude. Reformule a última mensagem e tente novamente.');
    const reply = result.content?.filter(block => block.type === 'text').map(block => block.text || '').join('\n').trim();
    if (!reply) throw new Error('A Claude não retornou texto. Tente novamente.');
    return reply;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('A resposta demorou demais. Tente novamente.');
    if (error instanceof TypeError) throw new Error('Não foi possível conectar à Claude API. Confira sua conexão e tente novamente.');
    throw error;
  } finally { clearTimeout(timeout); }
}
async function requestReply(project) {
  pendingChats.add(project.id); chatErrors.delete(project.id); renderMessages();
  try {
    const reply = await getBotResponse(project);
    project.messages.push({text:reply,sender:'bot'});
  } catch (error) { chatErrors.set(project.id, error.message); }
  finally {
    pendingChats.delete(project.id);
    if (currentChatId === project.id) renderMessages();
    saveChats();
  }
}
async function sendMessage() {
  const message = userInput.value.trim();
  const project = getCurrentChat();
  if (!message || pendingChats.has(project.id)) return;
  if (!hasApiKey()) {
    showError('Configure sua nova chave em js/config.js e recarregue a página para conversar com a Corvinum.');
    return;
  }
  // Se uma chamada falhou, a nova mensagem substitui o turno pendente para permitir sua reformulação.
  if (project.messages.at(-1)?.sender === 'user') project.messages.at(-1).text = message;
  else project.messages.push({text:message,sender:'user'});
  if (project.title === 'Novo projeto') project.title = message.length > 42 ? message.slice(0,42) + '…' : message;
  userInput.value = ''; project.draft = ''; saveChats(); renderTabs();
  await requestReply(project);
}
function setSidebar(open) {
  document.getElementById('sidebar').classList.toggle('is-open', open);
  document.getElementById('sidebar-toggle').setAttribute('aria-expanded', String(open));
  document.querySelector('.sidebar-backdrop').hidden = !open;
  if (open) document.getElementById('new-chat').focus();
}
function openBriefing() {
  const project = getCurrentChat();
  briefingChatId = project.id;
  const fields = document.getElementById('briefing-fields');
  fields.replaceChildren();
  BRIEFING_FIELDS.forEach((name,index) => {
    const label = document.createElement('label'); label.textContent = name + ':';
    const input = document.createElement('textarea');
    input.name = name; input.id = `briefing-${index}`; input.rows = 2; input.placeholder = 'Não informado';
    input.value = typeof project.briefing[name] === 'string' ? project.briefing[name] : '';
    label.appendChild(input); fields.appendChild(label);
  });
  document.getElementById('briefing-hint').hidden = BRIEFING_FIELDS.every(name => project.briefing[name]?.trim());
  briefingDialog.showModal();
}
function saveBriefing() {
  const project = chats.find(chat => chat.id === briefingChatId);
  project.briefing = Object.fromEntries(new FormData(document.getElementById('briefing-form')));
  saveChats();
  return project;
}
document.getElementById('new-chat').addEventListener('click',addChat);
document.getElementById('clear-chats').addEventListener('click', () => {
  if (!confirm('Excluir todos os projetos salvos neste navegador? Essa ação não pode ser desfeita.')) return;
  chats = []; pendingChats.clear(); chatErrors.clear();
  addChat();
});
document.getElementById('chat-form').addEventListener('submit',event => { event.preventDefault(); sendMessage(); });
userInput.addEventListener('keydown',event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); sendMessage(); }
});
userInput.addEventListener('input', () => { getCurrentChat().draft = userInput.value; saveChats(); });
document.querySelectorAll('.suggestions button').forEach(button => button.addEventListener('click', () => {
  userInput.value = button.textContent; getCurrentChat().draft = userInput.value; saveChats(); userInput.focus();
}));
document.getElementById('retry-button').addEventListener('click', () => {
  const project = getCurrentChat();
  if (!pendingChats.has(project.id) && project.messages.at(-1)?.sender === 'user' && hasApiKey()) requestReply(project);
});
document.getElementById('sidebar-toggle').addEventListener('click', () => setSidebar(document.getElementById('sidebar-toggle').getAttribute('aria-expanded') !== 'true'));
document.querySelector('.sidebar-backdrop').addEventListener('click', () => setSidebar(false));
document.addEventListener('keydown',event => { if (event.key === 'Escape') setSidebar(false); });
document.getElementById('briefing-button').addEventListener('click',openBriefing);
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
document.getElementById('briefing-form').addEventListener('submit',event => { event.preventDefault(); saveBriefing(); briefingDialog.close(); });
document.getElementById('download-briefing').addEventListener('click', () => {
  const project = saveBriefing();
  const content = `CORVINUM — Briefing do Projeto\n${project.title}\n\n` + BRIEFING_FIELDS.map(name => `${name}: ${project.briefing[name]?.trim() || 'Não informado'}`).join('\n\n') + '\n\nDocumento preliminar. Validar informações e decisões técnicas com o arquiteto.';
  const url = URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a'); link.href = url; link.download = 'briefing-corvinum.txt'; link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
});
document.getElementById('settings-button').addEventListener('click', () => {
  document.getElementById('api-status').textContent = hasApiKey() ? 'Chave configurada. A conexão será verificada ao enviar uma mensagem.' : 'A integração com a Claude API ainda precisa de uma chave de API.';
  document.getElementById('settings-dialog').showModal();
});
function initAccount() {
  let session, clients;
  try { session = JSON.parse(localStorage.getItem('corvinum.session.v1')); } catch { session = null; }
  if (!session?.clientId) return;
  try { clients = JSON.parse(localStorage.getItem('corvinum.clients.v1')); } catch { clients = null; }
  const client = Array.isArray(clients) ? clients.find(candidate => candidate.id === session.clientId) : null;
  if (!client) return;
  const greeting = document.getElementById('account-greeting');
  greeting.textContent = `Olá, ${client.nome.split(' ')[0]}.`;
  greeting.hidden = false;
  const logoutButton = document.getElementById('logout-button');
  logoutButton.hidden = false;
  logoutButton.addEventListener('click', () => {
    localStorage.removeItem('corvinum.session.v1');
    location.href = 'login.html';
  });
}
initAccount();
loadChats();
