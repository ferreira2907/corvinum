import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo.jsx';

export default function Footer() {
  return (
    <footer id="contato" className="site-footer">
      <div>
        <Link className="brand" to="/">
          <BrandLogo size={24} />
          <span className="brand-text">CORVINUM</span>
        </Link>
        <p>Da conversa ao briefing, com mais clareza.</p>
        <p className="team-credit">
          Equipe: Pedro Ferreira, Flavio Monteiro, Davi Amaral, Pietro Ferrari, Alexandre Guimarães
          e Vinicius Kusminsky.
        </p>
      </div>
      <nav aria-label="Rodapé">
        <a href="#sobre">Projeto</a>
        <a href="#como-funciona">Como funciona</a>
        <a href="#arquitetos">Arquitetos</a>
        <a href="#planos">Planos</a>
        <Link to="/chat?exemplo=1">Demonstração</Link>
      </nav>
      <p className="footer-bottom">
        Corvinum · Arquitetura & Inteligência Artificial{' '}
        <span>Projeto em desenvolvimento · 2026</span>
      </p>
    </footer>
  );
}
