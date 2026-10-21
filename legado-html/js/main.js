const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(expanded));
  navigation.classList.toggle('is-open', expanded);
});
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
});
(function updateAccountLinks() {
  let session, clients;
  try { session = JSON.parse(localStorage.getItem('corvinum.session.v1')); } catch { session = null; }
  if (!session?.clientId) return;
  try { clients = JSON.parse(localStorage.getItem('corvinum.clients.v1')); } catch { clients = null; }
  const loggedIn = Array.isArray(clients) && clients.some(client => client.id === session.clientId);
  if (!loggedIn) return;
  document.querySelectorAll('a[href="login.html"]').forEach(link => {
    link.href = 'PaginaLogada.html';
    if (link.textContent.trim() === 'Entrar') link.textContent = 'Meu espaço';
  });
  const logoutButton = document.getElementById('nav-logout');
  if (!logoutButton) return;
  logoutButton.hidden = false;
  logoutButton.addEventListener('click', () => {
    localStorage.removeItem('corvinum.session.v1');
    location.href = 'index.html';
  });
})();
