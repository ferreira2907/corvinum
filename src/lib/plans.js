const baseFeatures = [
  'Atendimento guiado por IA',
  'Briefing estruturado e editável',
  'Referências conceituais a partir da conversa'
];

export const PRICING_PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    audience: 'Primeiro contato',
    desc: 'Para conhecer o atendimento guiado antes de assinar um plano.',
    features: [
      'Atendimento guiado por IA',
      'Briefing estruturado e editável',
      '1 atendimento ativo por vez'
    ],
    featured: false
  },
  {
    id: 'plus',
    name: 'Plus',
    price: 100,
    audience: 'Arquitetos autônomos',
    desc: 'Para organizar o primeiro atendimento na sua prática independente.',
    features: [...baseFeatures],
    featured: false
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 300,
    audience: 'Pequenos escritórios',
    desc: 'Uma proposta para incorporar o briefing guiado à rotina do escritório.',
    features: [...baseFeatures],
    featured: true
  },
  {
    id: 'max',
    name: 'Max',
    price: 500,
    audience: 'Equipes de arquitetura',
    desc: 'Uma proposta para equipes que querem estruturar o atendimento inicial.',
    features: [...baseFeatures],
    featured: false
  }
];

export const PLANS = Object.fromEntries(PRICING_PLANS.map(plan => [plan.id, plan]));
