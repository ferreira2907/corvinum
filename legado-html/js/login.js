const CLIENTS_KEY = 'corvinum.clients.v1';
const SESSION_KEY = 'corvinum.session.v1';

function loadClients() {
  try {
    const saved = JSON.parse(localStorage.getItem(CLIENTS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}
function saveClients(clients) {
  try { localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients)); return true; }
  catch { return false; }
}
function setSession(clientId) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ clientId })); } catch {}
}
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
function showMessage(id, message) {
  const element = document.getElementById(id);
  element.textContent = message;
  element.hidden = !message;
}

// Se já existe uma sessão, a pessoa não precisa logar de novo: manda para a página inicial.
if (getSession()?.clientId) location.href = 'index.html';

const tabLogin = document.getElementById('tab-login');
const tabSignup = document.getElementById('tab-signup');
const panelLogin = document.getElementById('panel-login');
const panelSignup = document.getElementById('panel-signup');
function selectTab(tab) {
  const isLogin = tab === 'login';
  tabLogin.classList.toggle('active', isLogin);
  tabSignup.classList.toggle('active', !isLogin);
  tabLogin.setAttribute('aria-selected', String(isLogin));
  tabSignup.setAttribute('aria-selected', String(!isLogin));
  panelLogin.hidden = !isLogin;
  panelSignup.hidden = isLogin;
  history.replaceState(null, '', isLogin ? '#entrar' : '#criar-conta');
}
tabLogin.addEventListener('click', () => { showMessage('login-success',''); showMessage('login-error',''); selectTab('login'); });
tabSignup.addEventListener('click', () => { showMessage('signup-error',''); selectTab('signup'); });
selectTab(location.hash === '#criar-conta' ? 'signup' : 'login');

// Máscaras simples de CEP e telefone (apenas formatação visual).
document.getElementById('signup-cep').addEventListener('input', event => {
  event.target.value = event.target.value.replace(/\D/g,'').slice(0,8).replace(/^(\d{5})(\d)/,'$1-$2');
});
document.getElementById('signup-telefone').addEventListener('input', event => {
  const digits = event.target.value.replace(/\D/g,'').slice(0,11);
  if (!digits) { event.target.value = ''; return; }
  if (digits.length <= 2) { event.target.value = `(${digits}`; return; }
  const ddd = digits.slice(0,2);
  const rest = digits.slice(2);
  const splitAt = rest.length > 4 ? rest.length - 4 : rest.length;
  event.target.value = rest.length > splitAt ? `(${ddd}) ${rest.slice(0,splitAt)}-${rest.slice(splitAt)}` : `(${ddd}) ${rest}`;
});

document.getElementById('login-form').addEventListener('submit', event => {
  event.preventDefault();
  showMessage('login-error','');
  const data = new FormData(event.target);
  const email = data.get('email').trim().toLowerCase();
  const senha = data.get('senha');
  const client = loadClients().find(candidate => candidate.email === email && candidate.senha === senha);
  if (!client) { showMessage('login-error','E-mail ou senha incorretos.'); return; }
  setSession(client.id);
  // Entrar no site leva para a página inicial, não direto para o chat com a IA.
  location.href = 'index.html';
});

document.getElementById('signup-form').addEventListener('submit', event => {
  event.preventDefault();
  showMessage('signup-error','');
  const data = new FormData(event.target);
  const email = data.get('email').trim().toLowerCase();
  const clients = loadClients();
  if (clients.some(candidate => candidate.email === email)) {
    showMessage('signup-error','Já existe uma conta com este e-mail. Use a aba "Já sou cliente" para entrar.');
    return;
  }
  const client = {
    id: crypto.randomUUID(),
    nome: data.get('nome').trim(),
    email,
    senha: data.get('senha'),
    telefone: data.get('telefone').trim(),
    cep: data.get('cep').trim(),
    moradia: data.get('moradia'),
    comodos: Number(data.get('comodos')),
    reformada: data.get('reformada'),
    objetivo: data.get('objetivo'),
    orcamento: data.get('orcamento'),
    observacoes: data.get('observacoes').trim(),
    criadoEm: new Date().toISOString()
  };
  clients.push(client);
  if (!saveClients(clients)) { showMessage('signup-error','Não foi possível salvar sua conta neste navegador.'); return; }
  // Conta criada não loga automaticamente: a pessoa precisa entrar com e-mail e senha.
  event.target.reset();
  selectTab('login');
  document.getElementById('login-form').elements.email.value = email;
  showMessage('login-success','Conta criada com sucesso! Entre com seu e-mail e senha para continuar.');
});
