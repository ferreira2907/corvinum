import { normalizeContext } from '../../shared/context.js';

// Fictional and isolated from saved projects. Opening this example never sends
// these messages to the API or adds them to the user's project history.
export function createExampleProject() {
  return {
    id: 'corvinum-demonstracao',
    title: 'Um quarto para descansar e criar',
    draft: '',
    briefing: {},
    messages: [
      { sender: 'user', text: 'Quero reformar meu quarto. Moro sozinho e uso o espaço para dormir e trabalhar em casa. Falta lugar para guardar livros e a mesa recebe pouca luz.' },
      { sender: 'bot', text: 'Vamos organizar essas duas necessidades: armazenamento e um espaço de trabalho mais confortável. Qual é o tamanho aproximado do quarto e o que você gostaria de manter?' },
      { sender: 'user', text: 'São aproximadamente 12 m², em São Paulo. Quero manter minha cama. Gosto de linhas simples e madeira clara. Tenho até R$ 20 mil e gostaria de começar em seis meses.' },
      { sender: 'bot', text: 'O ponto de partida está mais claro: um quarto que concilie descanso e trabalho, com atenção à iluminação e ao armazenamento. Podemos levar essas informações ao briefing e organizar referências conceituais. As medidas, a viabilidade e as escolhas de projeto serão aprofundadas com o arquiteto.' }
    ],
    context: normalizeContext({
      tipoProjeto: 'Reforma residencial', ambiente: 'Quarto',
      objetivo: 'Conciliar descanso e trabalho em casa', usuarios: 'Uma pessoa',
      localizacao: 'São Paulo, SP', dimensoes: 'Aproximadamente 12 m²',
      orcamento: 'Até R$ 20.000', prazo: 'Início desejado em seis meses',
      estilo: 'Linhas simples e madeira clara',
      problemasAtuais: ['Falta de lugar para livros', 'Pouca luz na mesa de trabalho'],
      prioridades: ['Armazenamento', 'Iluminação da área de trabalho'],
      referencias: ['Madeira clara'], elementosMantidos: ['Cama existente'],
      restricoes: ['Respeitar o orçamento informado'],
      pendencias: ['Confirmar medidas com o arquiteto', 'Conversar sobre acessibilidade e sustentabilidade']
    })
  };
}
