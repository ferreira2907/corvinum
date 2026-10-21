# Corvinum — versão local para o TCC

## Versão revisada para a pré-banca

Veja [PRE-BANCA.md](PRE-BANCA.md) para a comparação dos 10 slides com o site, alterações implementadas, validação atual e limites da instalação. A demonstração em `/chat?exemplo=1` pode ser explorada sem configurar IA ou e-mail. As fontes e a maquete são locais.

No PowerShell com execução de scripts desabilitada, use `npm.cmd` no lugar de `npm` nos comandos abaixo.

## Executar

O projeto é feito em **React** (com [Vite](https://vitejs.dev)) no frontend e um servidor **Node/Express** mínimo no backend (só ele fala com a Claude API — o navegador nunca vê a chave). É necessário ter o [Node.js](https://nodejs.org) instalado.

```
npm install
```

Depois, configure a chave (veja a seção abaixo) e rode:

```
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente `http://localhost:5173`). O `npm run dev` sobe automaticamente o backend (`http://localhost:8787`) junto com o frontend, se ele ainda não estiver rodando. O frontend só cuida da interface e encaminha as chamadas de `/api/*` para o backend, que é quem fala com a Claude API.

Para gerar uma versão final (estática): `npm run build` — os arquivos saem em `dist/`. Rodando só `npm run server` depois do build, o próprio backend também serve essa versão final em `http://localhost:8787` (sem precisar do `npm run dev`).

A versão anterior em HTML/CSS/JS puro (sem backend, sem contexto estruturado) foi preservada em [`legado-html/`](legado-html/) para consulta — ela não é mais a versão usada nem atualizada.

## Configurar Claude (Anthropic)

1. Gere uma chave em [console.anthropic.com](https://console.anthropic.com/settings/keys).
2. Copie `server/.env.example` para `server/.env`.
3. Abra `server/.env` e substitua `ANTHROPIC_API_KEY` pela sua chave.
4. Rode `npm run server` (ou reinicie, se já estava rodando).

`server/.env` nunca é enviado ao Git (está no `.gitignore`). O modelo usado é `claude-haiku-4-5`, configurável em `server/config.js` (via `ANTHROPIC_MODEL` no `.env`, se preferir trocar sem editar código).

**Aviso de segurança:** este projeto já teve uma chave real colada diretamente em `src/config.js` em uma versão anterior (por isso ela ficava visível no código enviado ao navegador). Essa chave foi movida para `server/.env` nesta migração, mas por ter ficado exposta no frontend em algum momento, o recomendado é **revogá-la no console da Anthropic e gerar uma nova**, colando a nova em `server/.env`.

## Configurar o envio de e-mail (código de verificação de cadastro)

Ao criar conta, a pessoa recebe um código de 6 dígitos por e-mail antes da conta ser salva de fato. Isso também usa `server/.env`:

1. No mesmo `server/.env`, preencha `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` e `MAIL_FROM`.
2. **Com Gmail** (mais simples para testar): `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER` é o e-mail completo, e `SMTP_PASS` é uma **senha de app** gerada em [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) — não a senha normal da conta (exige verificação em duas etapas ativada no Google). Qualquer outro provedor SMTP funciona do mesmo jeito, só trocando host/porta.
3. Reinicie `npm run server`.

Sem essas variáveis configuradas, o cadastro informa que o envio do código está indisponível — dá para ver esse status também em Configurações, dentro do chat. Na verificação de **29/09/2026**, o SMTP continuava sem configuração. A geração/validação do código (`npm test`) e os erros de validação da rota foram testados; a entrega real por e-mail ainda precisa ser conferida com as credenciais do provedor.

## Estrutura do projeto

```
shared/context.js       → schema do "contexto do projeto" e regras de mesclagem (usado por frontend e backend)
server/
  index.js              → servidor Express (rotas /api/chat e /api/status)
  config.js              → modelo da Claude e porta (nada secreto)
  lib/anthropic.js       → chamada real à Claude API (só roda no servidor)
  lib/schema.js          → formato de resposta estruturada (JSON schema + validação Zod)
  lib/mailer.js           → envio do e-mail de verificação (SMTP via nodemailer)
  lib/verificationCodes.js → códigos de verificação em memória (gera, confirma, expira)
  prompts/
    systemPrompt.js       → comportamento e limites da Corvinum
    roteiro.js             → roteiro de levantamento de necessidades
    exemplos.js            → exemplos de conversa (só estilo, nunca dados reais)
  .env.example            → modelo do arquivo de variáveis de ambiente
src/
  pages/Home.jsx          → página inicial
  pages/Login.jsx         → login/cadastro simulado (com verificação por e-mail)
  pages/Chat.jsx          → espaço de planejamento (sidebar, conversa, briefing)
  pages/Checkout.jsx      → assinatura simulada
  components/             → Header, Footer, BrandLogo, CrowField, PasswordField
  lib/claude.js           → chamada do frontend ao backend (nunca à Anthropic direto)
  lib/auth.js              → chamada do frontend às rotas de verificação por e-mail
  lib/briefing.js         → liga os campos do briefing ao contexto estruturado
  lib/storage.js          → contas e sessão no localStorage
  lib/format.js           → formatação estilo Discord das mensagens
  hooks/useScrollFx.js    → parallax/revelação da página inicial
  index.css               → todo o visual (preto/cinza/dourado), sem mudança de design nesta etapa
```

Roteamento entre páginas via [React Router](https://reactrouter.com) (`/`, `/login`, `/chat`, `/checkout`).

## Como a conversa funciona agora

Cada projeto tem, além do histórico de mensagens, um **contexto estruturado** (`contextoProjeto`, em `shared/context.js`): tipo de projeto, ambiente, objetivo, usuários, problemas atuais, localização, dimensões, orçamento, prazo, prioridades, estilo, referências, elementos que devem permanecer, restrições, acessibilidade, sustentabilidade e pendências.

A cada mensagem enviada:
1. O frontend manda o histórico da conversa **e** o contexto atual do projeto para `POST /api/chat`.
2. O backend monta o prompt (`SYSTEM_PROMPT` + roteiro + exemplos + um resumo do contexto atual) e pede à Claude uma resposta em formato estruturado: a mensagem para o cliente, as atualizações de contexto e as pendências — nunca JSON solto no chat.
3. O backend valida essa resposta (schema + Zod) e mescla as atualizações no contexto existente. **Uma atualização parcial nunca apaga o que já foi salvo** — só os campos que vieram preenchidos mudam.
4. Se a resposta vier em formato inválido ou a chamada falhar, o contexto anterior é preservado, um erro compreensível aparece no chat e dá para tentar de novo sem perder a mensagem digitada.
5. A resposta é sempre salva no projeto que a originou — mesmo que você troque de conversa enquanto ela ainda está "Pensando...".

O roteiro começa mais aprofundado para reforma de quarto, mas a Corvinum adapta as perguntas para outros ambientes (cozinha, banheiro, escritório, construção nova etc.) em vez de forçar o roteiro de quarto.

## Gerar briefing

O botão "Gerar briefing" abre um formulário com um campo por informação do contexto (mais "Observações", que é sempre manual). Os campos vêm **pré-preenchidos** com o que a conversa já levantou, mas isso só acontece quando o campo ainda não foi editado à mão — editar manualmente e gerar de novo nunca apaga o que você escreveu. O texto baixado também lista as pendências ainda em aberto e termina com o aviso: *"Briefing preliminar baseado nas informações do cliente. As informações e decisões técnicas devem ser revisadas pelo arquiteto."*

## Testar

### Automatizado
`npm test` roda **35 testes em 6 arquivos**, cobrindo contexto, resposta estruturada, códigos de verificação, briefing, referências e mensagens de erro. Esses testes não chamam a Claude de verdade. Todos passaram novamente em **29/09/2026**, assim como `npm run build`.

### Integração real — 29/09/2026

A configuração em `server/.env` foi carregada e a chamada real à Anthropic funcionou com o modelo `claude-haiku-4-5`. A verificação também passou pelo endpoint `POST /api/chat`, usando dados fictícios:

- A primeira mensagem registrou quarto, dimensão de 12 m² e orçamento de R$ 20 mil.
- A segunda mensagem corrigiu o orçamento para R$ 25 mil e preservou ambiente e dimensão.
- O status informou `hasKey: true` e `hasMail: false`; histórico vazio retornou HTTP 400.

Para repetir essa verificação, execute `node tmp/qa/check-live-api.mjs`. Ela inicia e encerra um servidor temporário, faz duas chamadas reais à Anthropic (com consumo de API) e salva apenas o resumo das verificações em `tmp/qa/live-api-results.json`, sem credenciais. O teste precisa de acesso de rede à Anthropic.

### Registros da versão anterior (chamada real à Claude)
A documentação anterior registrava os testes abaixo no endpoint `/api/chat`. A verificação de 29/09/2026 repetiu a extração de várias informações, a correção de orçamento e a rejeição de histórico vazio; os demais cenários abaixo permanecem como registros anteriores:
- Várias informações na mesma mensagem (ambiente, usuários e problema extraídos de uma vez).
- Cliente que não sabe o orçamento (`"cliente ainda não sabe"` registrado corretamente, sem inventar número).
- Correção explícita (orçamento atualizado quando o cliente muda a resposta).
- Necessidade de acessibilidade mencionada explicitamente (registrada) — sem deduzir por idade.
- Formato inválido / mensagens vazias (erros 400 tratados corretamente).
- Chave inválida (erro 401 mapeado para mensagem legível, verificado com uma chave falsa).

A revisão para a pré-banca validou a interface em navegador, incluindo troca de projeto durante resposta pendente, novas informações no briefing, preservação das edições, exportação, cadastro/login e checkout simulado. Esses testes de interface usaram respostas controladas de conversa e e-mail. A verificação real da IA descrita acima foi feita separadamente pelo servidor HTTP. Veja os resultados e limites atuais em [PRE-BANCA.md](PRE-BANCA.md).
