import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo.jsx';
import { clearSession, getLoggedInClient } from '../lib/storage.js';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [account, setAccount] = useState(null);

  useEffect(() => {
    setAccount(getLoggedInClient());
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleLogout() {
    clearSession();
    window.location.href = '/';
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <BrandLogo size={30} />
        <span className="brand-text">CORVINUM</span>
        <span className="brand-tagline">ARQUITETURA & INTELIGÊNCIA</span>
      </Link>
      <button
        className="menu-toggle"
        aria-controls="navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        Menu
      </button>
      <nav id="navigation" aria-label="Principal" className={menuOpen ? 'is-open' : ''}>
        <a href="#como-funciona" onClick={closeMenu}>
          Como funciona
        </a>
        <a href="#arquitetos" onClick={closeMenu}>
          Para arquitetos
        </a>
        <a href="#planos" onClick={closeMenu}>
          Planos
        </a>
        <Link to="/chat?exemplo=1" onClick={closeMenu}>
          Demonstração ↗
        </Link>
        {account ? (
          <>
            <Link to="/chat" onClick={closeMenu}>
              Meu espaço
            </Link>
            <button type="button" onClick={handleLogout}>
              Sair
            </button>
            <Link className="button small" to="/chat" onClick={closeMenu}>
              Iniciar projeto
            </Link>
          </>
        ) : (
          <>
            <Link to="/login" onClick={closeMenu}>
              Entrar
            </Link>
            <Link className="button small" to="/chat" onClick={closeMenu}>
              Iniciar projeto ↗
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
