import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import useScrollFx from '../hooks/useScrollFx.js';
import { PRICING_PLANS } from '../lib/plans.js';
import '../styles/home.css';

const ArchitectureScene = lazy(() => import('../components/ArchitectureScene.jsx'));
const STEPS = [
  [
    'Escutar',
    'Uma conversa que aproxima.',
    'O cliente conta o que imagina em linguagem natural. A IA pergunta sobre o espaço, a rotina e o que precisa mudar.',
  ],
  [
    'Organizar',
    'Cada resposta encontra seu lugar.',
    'Necessidades, limitações, orçamento e prioridades passam a compor um briefing que pode ser revisado e exportado.',
  ],
  [
    'Explorar',
    'Referências com um porquê.',
    'Preferências e prioridades informadas orientam um painel conceitual para a conversa com o profissional.',
  ],
  [
    'Projetar',
    'A criação continua com você.',
    'O arquiteto interpreta o contexto, avalia a viabilidade e conduz as decisões técnicas e criativas.',
  ],
];

function Preview() {
  const [active, setActive] = useState('briefing');
  return (
    <div className="product-preview">
      <div className="preview-top">
        <span>
          <i /> ESTUDO 001
        </span>
        <span>EXEMPLO ILUSTRATIVO</span>
      </div>
      <div className="preview-switch" role="group" aria-label="Explorar entregáveis">
        {['conversa', 'briefing', 'referencias'].map((key, i) => (
          <button key={key} onClick={() => setActive(key)} aria-pressed={active === key}>
            0{i + 1} {['Conversa', 'Briefing', 'Referências'][i]}
          </button>
        ))}
      </div>
      <div className="preview-content" aria-live="polite">
        {active === 'conversa' && (
          <div className="preview-conversation">
            <p className="preview-bubble">
              Quero um quarto para descansar e trabalhar. Falta espaço para meus livros.
            </p>
            <p className="eyebrow">CORVINUM</p>
            <p>
              Vamos entender sua rotina. Quais são as medidas aproximadas do quarto e o que você
              gostaria de manter?
            </p>
            <span className="preview-caption">Perguntas que partem do seu contexto.</span>
          </div>
        )}
        {active === 'briefing' && (
          <>
            <span className="preview-doc-label">BRIEFING ARQUITETÔNICO / 001</span>
            <h3>
              Um quarto para
              <br />
              descansar e criar.
            </h3>
            <dl className="preview-data">
              <div>
                <dt>AMBIENTE</dt>
                <dd>Quarto · aproximadamente 12 m²</dd>
              </div>
              <div>
                <dt>PRIORIDADES</dt>
                <dd>Armazenamento e iluminação</dd>
              </div>
              <div>
                <dt>ORÇAMENTO</dt>
                <dd>Até R$ 20.000</dd>
              </div>
              <div>
                <dt>A PRESERVAR</dt>
                <dd>Cama existente</dd>
              </div>
            </dl>
            <span className="preview-caption">Editável. Exportável. Pronto para aprofundar.</span>
          </>
        )}
        {active === 'referencias' && (
          <>
            <span className="preview-doc-label">PAINEL CONCEITUAL / SEM ESCALA</span>
            <div
              className="material-study"
              aria-label="Composição abstrata de planos, luz e madeira clara"
            >
              <div className="study-sun" />
              <div className="study-wall" />
              <div className="study-slab" />
              <div className="study-column" />
            </div>
            <h3>
              Linhas simples.
              <br />
              Madeira clara. Mais luz.
            </h3>
            <span className="preview-caption">
              Direções informadas no exemplo, para discutir com o arquiteto.
            </span>
          </>
        )}
      </div>
      <Link to="/chat?exemplo=1" className="preview-footer">
        Explorar este projeto <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}

export default function Home() {
  useScrollFx();
  return (
    <div className="home-page">
      <a className="skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <section className="hero section" id="inicio">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" /> INTELIGÊNCIA ARTIFICIAL A SERVIÇO DA ARQUITETURA
            </p>
            <h1>
              Da conversa
              <br />
              ao briefing.
              <br />
              <em>
                Com mais
                <br className="desktop-break" /> clareza.
              </em>
            </h1>
            <p className="lead">
              Mais contexto para o arquiteto.
              <br />
              Mais espaço para criar.
            </p>
            <p className="hero-description">
              A Corvinum transforma o primeiro atendimento em necessidades, prioridades e
              referências organizadas. Porque um bom projeto começa por entender as pessoas.
            </p>
            <div className="actions">
              <Link className="button" to="/chat">
                Começar meu projeto <span aria-hidden="true">↗</span>
              </Link>
              <Link className="text-link" to="/chat?exemplo=1">
                Explorar demonstração
              </Link>
            </div>
            <p className="hero-note">Para arquitetos, escritórios e seus clientes.</p>
          </div>
          <div className="hero-model">
            <div className="model-overline">
              <span>IDEIAS GANHAM ESTRUTURA</span>
              <span>FIG. 01 ↗</span>
            </div>
            <Suspense
              fallback={
                <div className="model-loading" aria-label="Carregando maquete arquitetônica">
                  <span>
                    +<br />
                    ESTUDO DE VOLUMES
                  </span>
                </div>
              }
            >
              <ArchitectureScene />
            </Suspense>
            <div className="model-footnote">
              <span>DA INTENÇÃO AO ESPAÇO.</span>
              <span>UM NOVO PONTO DE PARTIDA.</span>
            </div>
          </div>
        </section>
        <div className="home-flow">
          <span>O CLIENTE IMAGINA</span>
          <i aria-hidden="true">↗</i>
          <span>A CORVINUM ORGANIZA</span>
          <i aria-hidden="true">↗</i>
          <span>O ARQUITETO CRIA</span>
        </div>
        <section className="problem-band" id="sobre">
          <div className="section problem-content">
            <div className="reveal">
              <p className="eyebrow">01 / O PONTO DE PARTIDA</p>
              <h2>
                Antes de desenhar
                <br />
                um espaço,
                <br />
                <em>entenda quem vive nele.</em>
              </h2>
              <p className="problem-intro">
                Entre o que o cliente imagina e o que o arquiteto precisa saber, existe uma conversa
                que faz toda a diferença.
              </p>
            </div>
            <div className="problem-items">
              {[
                [
                  'Ideias difíceis de traduzir.',
                  'Desejos, limitações e orçamento nem sempre chegam com a clareza necessária para começar.',
                ],
                [
                  'Reuniões que voltam ao início.',
                  'Informações dispersas abrem espaço para desalinhamento, retrabalho e tempo perdido.',
                ],
                [
                  'Uma imagem precisa de contexto.',
                  'Referências bonitas ganham sentido quando consideram a rotina, as prioridades e as restrições de quem vai usar o espaço.',
                ],
              ].map(([title, text], i) => (
                <article className="reveal" key={title}>
                  <span>0{i + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section platform-section" id="como-funciona">
          <div className="platform-copy">
            <p className="eyebrow reveal">02 / DO ATENDIMENTO AO PROJETO</p>
            <h2 className="reveal">
              Boas perguntas.
              <br />
              <em>Melhores começos.</em>
            </h2>
            <p className="section-intro reveal">
              Atendimento guiado, briefing estruturado e referências conceituais. Um fluxo que
              aproxima cliente e arquiteto.
            </p>
            <div className="process-list">
              {STEPS.map(([label, title, desc], i) => (
                <article key={label} className="reveal">
                  <span className="process-number">0{i + 1}</span>
                  <div>
                    <p className="process-label">{label}</p>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div className="preview-column reveal">
            <Preview />
            <p className="preview-note">
              O briefing é preliminar. A interpretação, a viabilidade e as decisões técnicas
              permanecem com o arquiteto.
            </p>
          </div>
        </section>
        <section className="professional-band" id="arquitetos">
          <div className="section professional-layout">
            <div className="reveal">
              <p className="eyebrow">03 / PENSADA PARA QUEM PROJETA</p>
              <h2>
                Seu tempo é<br />
                para <em>criar.</em>
              </h2>
              <p className="professional-lead">
                A IA prepara o terreno.
                <br />A arquitetura continua sendo sua.
              </p>
              <Link className="button" to="/chat?exemplo=1">
                Conhecer o fluxo <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="audience-details reveal">
              <article>
                <span className="audience-tag">ARQUITETOS & ESCRITÓRIOS</span>
                <h3>
                  Chegue à primeira reunião
                  <br />
                  com um ponto de partida.
                </h3>
                <p>
                  Para profissionais autônomos e escritórios de pequeno e médio porte que querem
                  dedicar mais atenção à criação e menos à organização de informações.
                </p>
                <ul>
                  <li>Necessidades e objetivos reunidos</li>
                  <li>Orçamento, prazo e restrições visíveis</li>
                  <li>Preferências para aprofundar com o cliente</li>
                </ul>
              </article>
              <article id="clientes">
                <span className="audience-tag">QUEM VAI REFORMAR OU CONSTRUIR</span>
                <h3>Sua ideia merece ser ouvida.</h3>
                <p>
                  Não precisa conhecer termos técnicos. Conte o que deseja transformar e organize
                  suas ideias antes de conversar com o profissional.
                </p>
                <Link className="text-link" to="/chat">
                  Organizar minha ideia ↗
                </Link>
              </article>
            </div>
          </div>
        </section>
        <section className="section intelligence-section" id="inteligencia">
          <div className="intelligence-heading reveal">
            <p className="eyebrow">04 / INTELIGÊNCIA COM CONTEXTO</p>
            <h2>
              Uma aliada do arquiteto.
              <br />
              <em>Desde a primeira pergunta.</em>
            </h2>
          </div>
          <div className="principle-grid">
            {[
              [
                '↗',
                'A conversa tem memória.',
                'A IA integrada via API usa as informações do projeto para dar continuidade ao atendimento e organizar o que ainda precisa ser definido.',
              ],
              [
                '⊞',
                'O contexto vem primeiro.',
                'Rotina, acessibilidade, sustentabilidade e elementos a preservar também podem orientar o briefing, quando informados pelo cliente.',
              ],
              [
                '⌁',
                'Você acompanha o processo.',
                'Revise o briefing e baixe uma cópia. Nesta versão, projetos ficam neste navegador; mensagens e contexto são enviados à IA durante a conversa.',
              ],
            ].map(([icon, title, text]) => (
              <article className="reveal" key={title}>
                <span className="principle-symbol" aria-hidden="true">
                  {icon}
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="section pricing home-pricing" id="planos">
          <div className="pricing-heading">
            <div>
              <p className="eyebrow">05 / UM MODELO PARA CRESCER JUNTO</p>
              <h2>
                Mais clareza.
                <br />
                <em>Na escala do seu escritório.</em>
              </h2>
            </div>
            <p>
              Planos de assinatura previstos para a plataforma.
              <br />
              <span className="commercial-note">Proposta comercial em validação.</span>
            </p>
          </div>
          <div className="pricing-grid">
            {PRICING_PLANS.map((plan, i) => (
              <article key={plan.id} className={`pricing-card${plan.featured ? ' featured' : ''}`}>
                <div className="plan-top">
                  <p className="plan-name">{plan.name}</p>
                  <span>0{i + 1}</span>
                </div>
                <p className="plan-desc">{plan.desc}</p>
                <p className="price">
                  {plan.price === 0 ? (
                    'Grátis'
                  ) : (
                    <>
                      <span className="price-currency">R$</span>
                      {plan.price}
                      <span className="price-period">/mês</span>
                    </>
                  )}
                </p>
                <ul className="plan-features">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <Link className="button small" to={`/checkout?plano=${plan.id}`}>
                  {plan.price === 0 ? 'Começar grátis' : `Conhecer ${plan.name}`}{' '}
                  <span aria-hidden="true">↗</span>
                </Link>
              </article>
            ))}
          </div>
          <div className="pricing-disclosure">
            <p>
              <strong>Em planejamento para o lançamento:</strong> degustação gratuita de 14 dias
              nos planos pagos para novos escritórios.
            </p>
            <p>
              Nesta versão, o fluxo de assinatura é demonstrativo. Não há cobrança nem ativação de
              plano.
            </p>
          </div>
        </section>
        <section className="section future-section">
          <div className="reveal">
            <p className="eyebrow">06 / O QUE ESTAMOS CONSTRUINDO</p>
            <h2>
              Uma visão clara.
              <br />
              Um passo de cada vez.
            </h2>
            <p>
              Empoderar arquitetos e preservar a criatividade. Esse é o princípio que orienta a
              Corvinum.
            </p>
          </div>
          <div className="roadmap-list">
            <details open>
              <summary>
                <span>Disponível nesta versão</span>
                <span aria-hidden="true">+</span>
              </summary>
              <p>
                Conversa guiada com IA quando o serviço está configurado, briefing editável e
                exportável, painel de referências conceituais e demonstração de um projeto completo.
              </p>
            </details>
            <details>
              <summary>
                <span>Próxima etapa · validação</span>
                <span aria-hidden="true">+</span>
              </summary>
              <p>
                Testes de campo com escritórios, refinamento de UI/UX e captação de investimento. A
                infraestrutura em Google Cloud, o armazenamento em nuvem e os controles de
                privacidade fazem parte da evolução prevista.
              </p>
            </details>
            <details>
              <summary>
                <span>Visão de futuro · 1 a 2 anos</span>
                <span aria-hidden="true">+</span>
              </summary>
              <p>
                Referências visuais mais completas e widgets ou plugins integrados a ferramentas de
                projeto, como AutoCAD e Revit. Integrações ainda não disponíveis.
              </p>
            </details>
          </div>
        </section>
        <section className="final-band">
          <div className="section final-cta">
            <p className="eyebrow reveal">TODA BOA ARQUITETURA COMEÇA COM ALGUÉM.</p>
            <h2 className="reveal">
              Vamos entender
              <br />o próximo <em>projeto?</em>
            </h2>
            <Link className="button" to="/chat">
              Começar uma conversa <span aria-hidden="true">↗</span>
            </Link>
            <Link className="text-link" to="/chat?exemplo=1">
              Ver exemplo completo
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
