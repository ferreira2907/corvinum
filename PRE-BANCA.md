# Corvinum — revisão para a pré-banca

## Abrir a versão final

O projeto continua em React/Vite e Node/Express. Não foi adicionada dependência ao aplicativo.

```powershell
npm.cmd run build
npm.cmd run server
```

Abra `http://localhost:8787`. Para apresentar o exemplo completo, abra `http://localhost:8787/chat?exemplo=1`.

O exemplo contém conversa e dados fictícios identificados na tela. Permite explorar e editar o briefing, baixar o texto e abrir as referências. Não chama a IA nem altera os projetos salvos. O botão “Começar o meu” abre um projeto próprio.

Para desenvolvimento, mantenha `npm.cmd run server` e `npm.cmd run dev` em terminais separados. O frontend fica em `http://localhost:5173`.

## Comparação com os 10 slides

Fonte: `slides para pré-banca.pdf`, fornecido para esta revisão. O nome no material é **CORVINUM**, mantido no produto e nas rotas existentes.

| Slide | Conteúdo apresentado | Representação no site |
| --- | --- | --- |
| 1 | Corvinum, inovação em arquitetura | Marca, paleta ameixa/amarelo, tipografia ampla e maquete arquitetônica no hero. |
| 2 | Comunicação difícil, retrabalho, missão e visão | Seção sobre o problema e explicação do papel da IA como apoio ao arquiteto. Percentuais e prazos sem fonte no slide não foram transformados em promessas comerciais. |
| 3 | Arquitetos autônomos e escritórios como público principal; clientes como público secundário | Hero, seção para arquitetos e descrições dos planos priorizam profissionais. Clientes continuam com entrada e explicação próprias. |
| 4 | Chat guiado, briefing inteligente, referências contextualizadas | Chat real integrado ao backend, briefing editável/exportável e painel de composições conceituais baseado no contexto informado. O painel não é geração de imagens por IA nem projeto técnico. |
| 5 | IA por API, interface responsiva, Google Cloud e proteção dos dados | Integração existente preservada; interface revisada. Nuvem e controles de privacidade constam como evolução prevista, pois o protótipo salva dados no navegador. |
| 6 | SaaS, planos R$ 100/300/500, freemium e 14 dias de degustação | Valores mantidos em uma fonte única. Assinatura explicitamente simulada desde a primeira etapa. Freemium e degustação apresentados como proposta de lançamento. |
| 7 | Atendimento + briefing + referências; concorrência e SWOT | Os três entregáveis aparecem no mesmo fluxo. A landing explica o diferencial sem alegações comparativas sobre concorrentes. SWOT permanece como conteúdo da apresentação empresarial. |
| 8 | Investimento inicial e seis sócios | Créditos dos seis integrantes preservados no rodapé. O CAPEX de R$ 89 mil e sua divisão permanecem no material empresarial; não representam recurso ou preço ao cliente. |
| 9 | “Da conversa ao briefing, com mais clareza” e marketing | Conceito adotado no hero, metadados e rodapé. Demonstração acessível pelo site. Canais e verba de mídia não foram apresentados como operações já implantadas. |
| 10 | Validação, investimento, evolução para AutoCAD/Revit | Seção de próximos passos distingue versão disponível, validação e visão de 1–2 anos. Não afirma parceria comercial com escritórios citados como possibilidade no slide. |

## O que mudou

- Home com hierarquia editorial, alternância de fundos, demonstração interativa dos entregáveis e conteúdo focado no relacionamento arquiteto–cliente.
- Maquete original em WebGL nativo, carregada em módulo separado; botões Estrutura/Volumes, resposta discreta ao ponteiro e à rolagem.
- SVG equivalente no celular, com movimento reduzido ou quando WebGL falha. Renderização sob demanda, pausa fora da tela/aba e DPR limitado a 1,5.
- Login, cadastro, assinatura, chat, modais, navegação, rodapé e estados de erro com identidade consistente.
- Fontes Poppins locais, com licença em `public/fonts/OFL.txt`. Não há imagens remotas ou modelos 3D para carregar.
- Navegação por teclado, foco visível, abas de acesso com setas/Home/End, diálogos nativos e página 404.
- Login de uma conta válida segue para `/chat`. CTAs de projeto não criam o ciclo de redirecionamentos anterior.
- Briefing salva apenas campos editados. Campos automáticos continuam acompanhando a conversa; edições intencionais, inclusive vazias, são preservadas. “Usar conversa” restaura o preenchimento automático.
- Valores já salvos em briefings antigos foram preservados. É possível liberá-los individualmente com “Usar conversa”.
- Referências conceituais usam estilo, prioridades e referências declaradas; não inventam preferências. Elementos visuais mudam para madeira, iluminação ou curvas quando mencionados afirmativamente.
- Respostas continuam vinculadas ao projeto que iniciou a requisição, mesmo após trocar de projeto.
- A interface informa indisponibilidade da conversa e oferece a demonstração quando a integração não está configurada.
- A chave literal remanescente no código legado foi removida. Uma chave anteriormente exposta deve ser revogada e substituída pelo responsável na Anthropic.

A [Think Company](https://www.thinkcompany.com/) foi examinada como referência de hierarquia tipográfica, contraste, espaço e composição visual. O layout e os elementos arquitetônicos desta versão são próprios da Corvinum.

## Limites reais desta instalação

Na verificação de **29/09/2026**, o endpoint local informou **IA com credencial** e **e-mail sem configuração**. A chamada real à Anthropic passou tanto pela função de integração quanto por `POST /api/chat`, incluindo extração de dados e correção de orçamento com preservação do contexto. A entrega de código por SMTP ainda não foi validada: preencha as variáveis de e-mail em `server/.env` e reinicie o servidor para usar esse serviço.

A conta continua sendo uma simulação local, com os dados no navegador. Projetos não possuem sincronização em nuvem nem isolamento por conta; não há autenticação de produção, cobrança, limite de projetos por plano, anúncios, contagem de trial ou plugins de projeto. Esses serviços não foram anunciados como disponíveis.

As referências atuais são composições abstratas para apoiar a conversa. Renderizações de ambientes ou geração de imagens por IA continuam fora da versão implementada.

## Validação da interface — 28/09/2026

- `npm.cmd run build`: concluído, com a versão final em `dist/`.
- `npm.cmd test`: **35 testes aprovados**, em 6 arquivos; contexto, schema, códigos, briefing, referências e mensagens de erro.
- **30 combinações de página e resolução**: Home, login, cadastro, chat, exemplo e checkout em 1440, 1280, 768, 390 e 320 pixels. Nenhum overflow horizontal ou erro JavaScript não tratado detectado.
- **10 grupos de interação aprovados**: WebGL/controles, perda e recuperação de contexto, revelações e menu móvel, exemplo isolado/download, assinatura completa, atualização do briefing, resposta no projeto de origem, repetição após erro, cadastro/login e fallback/movimento reduzido.
- Revisão adicional em 1280×800, 768×1024 e 320×568: sem erros de console nem requisições de recursos com falha. Cadastro, diálogos, navegação de teclado e página 404 conferidos.
- Inspeção visual das capturas de Home, login/cadastro, chat, referências, briefing e checkout em desktop e mobile; hero também conferido em notebook e tablet. Corrigidos sincronização da aba por URL e palavras unidas por quebra de linha no celular durante essa etapa.
- Na página inicial, os recursos vieram apenas da origem local: aproximadamente **347 kB transferidos sem compressão HTTP**, nessa medição. Fontes locais totalizam cerca de 31 kB. A cena 3D adiciona um módulo de 11,05 kB, separado do bundle principal; não mantém um ciclo contínuo de renderização quando ociosa.
- O servidor respondeu em `/api/status`; a validação de mensagem vazia retornou HTTP 400. Credenciais de IA e SMTP ausentes, conforme descrito acima.

Os testes e a inspeção visual foram executados na versão de produção servida pelo Express, além da compilação Vite. As respostas de chat e a entrega/confirmação de e-mail foram substituídas por respostas controladas nos testes dos formulários e da concorrência entre projetos; isso valida a interface e seu contrato, sem comprovar o funcionamento dos provedores externos.

## Verificação real da IA — 29/09/2026

- `npm.cmd test`: **35 testes aprovados**, em 6 arquivos.
- `npm.cmd run build`: concluído.
- A credencial em `server/.env` foi carregada; uma chamada direta à integração retornou resposta e contexto estruturados com `claude-haiku-4-5`.
- O teste HTTP `tmp/qa/check-live-api.mjs` iniciou um servidor temporário e enviou duas mensagens fictícias à API real. A primeira registrou quarto, 12 m² e orçamento de R$ 20 mil. A segunda atualizou o orçamento para R$ 25 mil e preservou ambiente e dimensão.
- `/api/status` retornou `hasKey: true` e `hasMail: false`. Histórico vazio em `/api/chat` retornou HTTP 400.
- Resultado salvo em `tmp/qa/live-api-results.json`, sem credenciais. A verificação requer rede liberada para a Anthropic e consome duas chamadas da API.

A inspeção visual e os cenários de interface listados acima não foram repetidos nesta etapa. O envio real de e-mail continua pendente de configuração SMTP.

Os scripts e capturas de QA ficam em `tmp/qa/` e não entram no build do produto.
