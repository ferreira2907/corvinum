import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo.jsx';
import { PLANS, PRICING_PLANS } from '../lib/plans.js';
import '../styles/account.css';

const STEPS = [
  { key: 'revisao', label: 'Escolha do plano' },
  { key: 'pagamento', label: 'Simulação' },
  { key: 'confirmacao', label: 'Conclusão' },
];

function formatPrice(value) {
  return value.toLocaleString('pt-BR');
}

function formatPlanPrice(value) {
  return value === 0 ? 'Grátis' : `R$ ${formatPrice(value)}/mês`;
}

function urlFor(plano, etapa) {
  return `/checkout?plano=${encodeURIComponent(plano)}&etapa=${encodeURIComponent(etapa)}`;
}

function Review({ plan, planoKey }) {
  return (
    <>
      <p className="account-eyebrow">01 / ESCOLHA DO PLANO</p>
      <h1>
        Mais espaço para <em>criar.</em>
      </h1>
      <p className="account-muted">{plan.desc}</p>
      <div className="account-plan-total">
        <div>
          <span className="account-plan-audience">{plan.audience}</span>
          <h2>Plano {plan.name}</h2>
        </div>
        <p className="account-price">
          {plan.price === 0 ? (
            'Grátis'
          ) : (
            <>
              <small>R$</small> {formatPrice(plan.price)}
              <span>/mês</span>
            </>
          )}
        </p>
      </div>
      <ul className="account-features">
        {plan.features.map((feature) => (
          <li key={feature}>
            <span aria-hidden="true">↗</span>
            {feature}
          </li>
        ))}
      </ul>
      <p className="account-plan-caption">COMPARE AS PROPOSTAS</p>
      <div className="account-plan-switch" role="group" aria-label="Trocar de plano">
        {PRICING_PLANS.map((item) => (
          <Link
            key={item.id}
            to={urlFor(item.id, 'revisao')}
            className={item.id === planoKey ? 'current' : ''}
            aria-current={item.id === planoKey ? 'true' : undefined}
          >
            <strong>{item.name}</strong>
            <span>{formatPlanPrice(item.price)}</span>
          </Link>
        ))}
      </div>
      <div className="account-disclosure">
        <span className="account-status">ASSINATURA SIMULADA</span>
        <p>
          Esta demonstração não realiza cobranças. Os planos são propostas comerciais; condições e
          diferenças de recursos estão em validação.
        </p>
      </div>
      <div className="account-actions">
        <Link className="account-back" to="/#planos">
          Voltar aos planos
        </Link>
        <Link className="account-button" to={urlFor(planoKey, 'pagamento')}>
          Continuar simulação <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </>
  );
}

function Payment({ plan, planoKey }) {
  return (
    <>
      <p className="account-eyebrow">02 / SIMULAÇÃO</p>
      <h1>
        Uma escolha para o seu <em>escritório.</em>
      </h1>
      <p className="account-muted">
        Confira a proposta do plano {plan.name}. Este fluxo demonstra a experiência de assinatura,
        sem solicitar dados de pagamento.
      </p>
      <dl className="account-summary">
        <div>
          <dt>Plano escolhido</dt>
          <dd>{plan.name}</dd>
        </div>
        <div>
          <dt>Valor proposto</dt>
          <dd>{formatPlanPrice(plan.price)}</dd>
        </div>
        <div>
          <dt>Público</dt>
          <dd>{plan.audience}</dd>
        </div>
        <div>
          <dt>Cobrança nesta demonstração</dt>
          <dd>Sem cobrança</dd>
        </div>
      </dl>
      <div className="account-disclosure">
        <span className="account-status">AMBIENTE DE DEMONSTRAÇÃO</span>
        <p>
          Nenhuma assinatura real será criada. Não solicitamos, coletamos ou armazenamos dados de
          pagamento neste fluxo.
        </p>
      </div>
      <div className="account-actions">
        <Link className="account-back" to={urlFor(planoKey, 'revisao')}>
          Voltar à escolha
        </Link>
        <Link className="account-button" to={urlFor(planoKey, 'confirmacao')}>
          Simular assinatura <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </>
  );
}

function Confirmation({ plan }) {
  return (
    <>
      <p className="account-eyebrow">03 / CONCLUSÃO</p>
      <span className="account-confirm-icon" aria-hidden="true">
        ✓
      </span>
      <h1>
        Pronto para a próxima <em>ideia.</em>
      </h1>
      <p className="account-muted">
        Simulação concluída. Explore o atendimento e transforme uma conversa em um ponto de partida
        para o projeto.
      </p>
      <dl className="account-summary">
        <div>
          <dt>Plano simulado</dt>
          <dd>{plan.name}</dd>
        </div>
        <div>
          <dt>Valor proposto</dt>
          <dd>{formatPlanPrice(plan.price)}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>Simulação concluída</dd>
        </div>
      </dl>
      <p className="account-note">
        Nenhuma cobrança foi realizada ou assinatura real criada. Esta é uma demonstração acadêmica
        da CORVINUM.
      </p>
      <div className="account-actions">
        <Link className="account-back" to="/">
          Voltar ao início
        </Link>
        <Link className="account-button" to="/chat">
          Iniciar uma conversa <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </>
  );
}

export default function Checkout() {
  const [searchParams] = useSearchParams();
  const contentRef = useRef(null);
  const previousStep = useRef(null);
  const planoKey = Object.hasOwn(PLANS, searchParams.get('plano'))
    ? searchParams.get('plano')
    : 'pro';
  const etapa = STEPS.some((step) => step.key === searchParams.get('etapa'))
    ? searchParams.get('etapa')
    : 'revisao';
  const plan = PLANS[planoKey];
  const stepIndex = STEPS.findIndex((step) => step.key === etapa);

  useEffect(() => {
    document.title = `${STEPS[stepIndex].label} · ${plan.name} — CORVINUM`;
    if (previousStep.current && previousStep.current !== etapa) {
      contentRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    previousStep.current = etapa;
  }, [plan.name, etapa, stepIndex]);

  return (
    <div className="account-page">
      <a className="skip" href="#checkout-content">
        Pular para o conteúdo
      </a>
      <header className="account-header">
        <Link className="brand" to="/">
          <BrandLogo size={30} />
          <span className="brand-text">CORVINUM</span>
        </Link>
        <Link className="account-back" to="/#planos">
          Voltar ao site <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <main className="account-checkout-layout">
        <aside className="account-checkout-intro" aria-label="Sobre a assinatura">
          <p className="account-eyebrow">CORVINUM PARA SUA ROTINA</p>
          <p className="account-checkout-title">
            Mais clareza no começo.
            <br />
            <em>Mais liberdade na criação.</em>
          </p>
          <p className="account-lead">
            Atendimento, briefing e referências conceituais no mesmo fluxo. A criatividade continua
            sendo sua.
          </p>
          <div className="account-checkout-mark" aria-hidden="true">
            <BrandLogo size={130} />
          </div>
          <p className="account-note">
            Além do plano Free, o modelo de lançamento prevê degustação de 14 dias nos planos
            pagos para novos escritórios. Disponibilidade e condições ainda em validação.
          </p>
        </aside>
        <div className="account-checkout-main">
          <ol className="account-steps" aria-label="Etapas da assinatura">
            {STEPS.map((step, index) => (
              <li
                key={step.key}
                className={index === stepIndex ? 'active' : index < stepIndex ? 'done' : ''}
                aria-current={index === stepIndex ? 'step' : undefined}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>
                {step.label}
              </li>
            ))}
          </ol>
          <section
            className="account-card account-checkout-card"
            id="checkout-content"
            tabIndex={-1}
            ref={contentRef}
          >
            {etapa === 'revisao' && <Review plan={plan} planoKey={planoKey} />}
            {etapa === 'pagamento' && <Payment plan={plan} planoKey={planoKey} />}
            {etapa === 'confirmacao' && <Confirmation plan={plan} />}
          </section>
        </div>
      </main>
    </div>
  );
}
