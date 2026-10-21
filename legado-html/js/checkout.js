const PLANS = {
  plus: {
    name: 'Plus',
    price: 100,
    desc: 'Para quem está começando a organizar uma ideia.',
    features: ['1 projeto ativo', 'Conversas ilimitadas com a Corvinum', 'Briefing exportável em texto']
  },
  pro: {
    name: 'Pro',
    price: 300,
    desc: 'Para quem quer acompanhar mais de um projeto com atenção.',
    features: ['Até 5 projetos ativos', 'Tudo do plano Plus', 'Briefing com maior nível de detalhe', 'Suporte prioritário por e-mail']
  },
  max: {
    name: 'Max',
    price: 500,
    desc: 'Para escritórios e projetos maiores, com prioridade total.',
    features: ['Projetos ativos ilimitados', 'Tudo do plano Pro', 'Indicação de arquitetos parceiros', 'Suporte prioritário dedicado']
  }
};
const STEPS = [
  { key: 'revisao', label: 'Conferir assinatura' },
  { key: 'pagamento', label: 'Pagamento' },
  { key: 'confirmacao', label: 'Confirmação' }
];

function readParams() {
  const params = new URLSearchParams(location.search);
  const plano = PLANS[params.get('plano')] ? params.get('plano') : 'pro';
  const etapaKeys = STEPS.map(s => s.key);
  const etapa = etapaKeys.includes(params.get('etapa')) ? params.get('etapa') : 'revisao';
  return { plano, etapa };
}
function urlFor(plano, etapa) {
  return `checkout.html?plano=${encodeURIComponent(plano)}&etapa=${encodeURIComponent(etapa)}`;
}
function formatPrice(value) {
  return value.toLocaleString('pt-BR');
}

function renderStepper(currentEtapa) {
  const stepIndex = STEPS.findIndex(s => s.key === currentEtapa);
  const list = document.getElementById('checkout-steps');
  list.replaceChildren();
  STEPS.forEach((step, index) => {
    const li = document.createElement('li');
    li.textContent = `${index + 1}. ${step.label}`;
    if (index === stepIndex) li.classList.add('active');
    else if (index < stepIndex) li.classList.add('done');
    list.appendChild(li);
  });
}

function renderPlanSwitch(plano, etapa) {
  const wrap = document.createElement('div');
  wrap.className = 'plan-switch';
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', 'Trocar de plano');
  Object.keys(PLANS).forEach(key => {
    const a = document.createElement('a');
    a.href = urlFor(key, etapa);
    a.textContent = `${PLANS[key].name} · R$ ${formatPrice(PLANS[key].price)}`;
    if (key === plano) { a.classList.add('current'); a.setAttribute('aria-current', 'true'); }
    wrap.appendChild(a);
  });
  return wrap;
}

function renderReview(plano) {
  const plan = PLANS[plano];
  const el = document.createElement('div');
  el.className = 'checkout-panel';
  el.innerHTML = `
    <p class="eyebrow">ETAPA 1 · CONFERIR ASSINATURA</p>
    <h2>Plano ${plan.name}</h2>
    <p class="muted">${plan.desc}</p>
    <div class="checkout-plan-row">
      <div>
        <p class="plan-name">Assinatura ${plan.name}</p>
        <p class="muted" style="margin:0">Cobrança mensal recorrente</p>
      </div>
      <p class="price">R$ ${formatPrice(plan.price)}<span class="price-period">/mês</span></p>
    </div>
    <ul class="checkout-summary-list">
      ${plan.features.map(f => `<li><span>${f}</span><span aria-hidden="true">✓</span></li>`).join('')}
    </ul>
    <p class="eyebrow" style="margin-bottom:12px">TROCAR DE PLANO</p>
  `;
  el.appendChild(renderPlanSwitch(plano, 'revisao'));
  const actions = document.createElement('div');
  actions.className = 'checkout-actions';
  actions.innerHTML = `
    <a class="text-link" href="index.html#planos">Voltar aos planos</a>
    <a class="button" href="${urlFor(plano, 'pagamento')}">Continuar para pagamento ↗</a>
  `;
  el.appendChild(actions);
  return el;
}

function renderPayment(plano) {
  const plan = PLANS[plano];
  const el = document.createElement('div');
  el.className = 'checkout-panel';
  el.innerHTML = `
    <p class="eyebrow">ETAPA 2 · PAGAMENTO</p>
    <span class="sim-badge">AMBIENTE DE SIMULAÇÃO</span>
    <h2>Confirmar assinatura ${plan.name}</h2>
    <p class="muted">Esta é uma versão de demonstração (TCC). Nenhum dado de pagamento é solicitado, coletado ou armazenado, e nenhuma cobrança real é feita.</p>
    <ul class="checkout-summary-list">
      <li><span>Plano</span><span>${plan.name}</span></li>
      <li><span>Valor</span><span>R$ ${formatPrice(plan.price)}/mês</span></li>
      <li><span>Periodicidade</span><span>Mensal</span></li>
    </ul>
    <p class="sim-note">Ao continuar, a assinatura é apenas simulada para fins de demonstração deste projeto acadêmico.</p>
  `;
  const actions = document.createElement('div');
  actions.className = 'checkout-actions';
  actions.innerHTML = `
    <a class="text-link" href="${urlFor(plano, 'revisao')}">Voltar</a>
    <a class="button" href="${urlFor(plano, 'confirmacao')}">Simular assinatura</a>
  `;
  el.appendChild(actions);
  return el;
}

function renderConfirmation(plano) {
  const plan = PLANS[plano];
  const el = document.createElement('div');
  el.className = 'checkout-panel';
  el.innerHTML = `
    <p class="eyebrow">ETAPA 3 · CONFIRMAÇÃO</p>
    <p class="confirmation-icon" aria-hidden="true">✓</p>
    <h2>Simulação concluída</h2>
    <span class="sim-badge">NENHUMA COBRANÇA REAL FOI REALIZADA</span>
    <ul class="checkout-summary-list">
      <li><span>Plano simulado</span><span>${plan.name}</span></li>
      <li><span>Valor</span><span>R$ ${formatPrice(plan.price)}/mês</span></li>
      <li><span>Status</span><span>Simulação concluída</span></li>
    </ul>
    <p class="sim-note">Esta tela representa apenas o fluxo de assinatura para fins de demonstração acadêmica (TCC). Nenhuma assinatura real foi criada.</p>
  `;
  const actions = document.createElement('div');
  actions.className = 'checkout-actions';
  actions.innerHTML = `
    <a class="text-link" href="index.html">Voltar à página inicial</a>
    <a class="button" href="PaginaLogada.html">Ir para meus projetos ↗</a>
  `;
  el.appendChild(actions);
  return el;
}

function render() {
  const { plano, etapa } = readParams();
  document.title = `Checkout · ${PLANS[plano].name} — Corvinum`;
  renderStepper(etapa);
  const root = document.getElementById('checkout-content');
  root.replaceChildren();
  if (etapa === 'revisao') root.appendChild(renderReview(plano));
  else if (etapa === 'pagamento') root.appendChild(renderPayment(plano));
  else root.appendChild(renderConfirmation(plano));
}

window.addEventListener('popstate', render);
render();
