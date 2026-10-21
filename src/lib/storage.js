const CLIENTS_KEY = 'corvinum.clients.v1';
const SESSION_KEY = 'corvinum.session.v1';

export function getClients() {
  try {
    const saved = JSON.parse(localStorage.getItem(CLIENTS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}

export function saveClients(clients) {
  try { localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients)); return true; }
  catch { return false; }
}

export function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

export function setSession(clientId) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ clientId })); } catch { /* ignore */ }
}

export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

export function getLoggedInClient() {
  const session = getSession();
  if (!session?.clientId) return null;
  return getClients().find(client => client.id === session.clientId) || null;
}
