import { useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Chat from './pages/Chat.jsx';
import Checkout from './pages/Checkout.jsx';

export default function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const titles = {
      '/': 'Corvinum — Da conversa ao briefing, com mais clareza.',
      '/login': 'Sua conta — Corvinum',
      '/chat': 'Seu espaço de planejamento — Corvinum',
      '/checkout': 'Planos — Corvinum',
    };
    document.title = titles[pathname] || 'Página não encontrada — Corvinum';
    if (hash) {
      const frame = requestAnimationFrame(() =>
        document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView(),
      );
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route
        path="*"
        element={
          <main className="section not-found">
            <p className="eyebrow">CORVINUM / 404</p>
            <h1>
              Este espaço
              <br />
              ainda não existe.
            </h1>
            <p>Volte ao início para encontrar o seu próximo projeto.</p>
            <Link className="button" to="/">
              Voltar ao início ↗
            </Link>
          </main>
        }
      />
    </Routes>
  );
}
