import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo.jsx';
import ContextReferences from '../components/ContextReferences.jsx';
import { getBotResponse, getStatus } from '../lib/claude.js';
import { renderFormattedText } from '../lib/format.js';
import { clearSession, getLoggedInClient } from '../lib/storage.js';
import {
  BRIEFING_FIELDS,
  buildBriefingText,
  isBriefingComplete,
  normalizeBriefingOverrides,
  resolveBriefingValues,
} from '../lib/briefing.js';
import { createExampleProject } from '../lib/exampleProject.js';
import { createEmptyContext, normalizeContext } from '../../shared/context.js';
import './chat.css';

const STORAGE_KEY = 'corvinum.projects.v1';
const SUGGESTIONS = [
  'Quero reformar meu quarto',
  'Quero construir uma casa',
  'Quero reformar minha cozinha',
  'Preciso planejar um escritório',
];

function newChatRecord() {
  return {
    id: crypto.randomUUID(),
    title: 'Novo projeto',
    messages: [],
    context: createEmptyContext(),
    briefing: {},
    draft: '',
  };
}

function loadInitialState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.chats) && saved.chats.length) {
      const chats = saved.chats
        .filter(
          (chat) =>
            chat &&
            typeof chat.id === 'string' &&
            typeof chat.title === 'string' &&
            Array.isArray(chat.messages),
        )
        .map((chat) => ({
          id: chat.id,
          title: chat.title,
          messages: chat.messages.filter(
            (msg) => msg && typeof msg.text === 'string' && ['user', 'bot'].includes(msg.sender),
          ),
          // Projetos criados antes desta versão não tinham contexto estruturado: entram com um contexto vazio.
          context: normalizeContext(chat.context),
          briefing: normalizeBriefingOverrides(chat.briefing),
          draft: typeof chat.draft === 'string' ? chat.draft : '',
        }));
      if (chats.length) {
        const currentChatId = chats.some((chat) => chat.id === saved.currentChatId)
          ? saved.currentChatId
          : chats[0].id;
        return { chats, currentChatId };
      }
    }
  } catch {
    /* histórico inválido: começa do zero */
  }
  const chat = newChatRecord();
  return { chats: [chat], currentChatId: chat.id };
}

export default function Chat() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isExample = searchParams.get('exemplo') === '1';
  const [example, setExample] = useState(createExampleProject);
  const [state, setState] = useState(loadInitialState);
  const [pendingIds, setPendingIds] = useState(() => new Set());
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [account, setAccount] = useState(null);
  const [briefingChatId, setBriefingChatId] = useState(null);
  const [briefingEdits, setBriefingEdits] = useState({});
  const [serverStatus, setServerStatus] = useState(null);
  const [statusCheck, setStatusCheck] = useState(0);

  const briefingDialogRef = useRef(null);
  const settingsDialogRef = useRef(null);
  const referencesDialogRef = useRef(null);
  const handoffDialogRef = useRef(null);
  const chatScrollRef = useRef(null);
  const textareaRef = useRef(null);

  const { chats } = state;
  const currentChatId = isExample ? example.id : state.currentChatId;
  const currentChat = isExample ? example : chats.find((chat) => chat.id === currentChatId);
  const briefingChat =
    briefingChatId === example.id ? example : chats.find((chat) => chat.id === briefingChatId);

  useEffect(() => {
    if (isExample) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setSaveError('');
    } catch {
      setSaveError(
        'Não foi possível salvar neste navegador. Mantenha a página aberta e baixe seu briefing.',
      );
    }
  }, [state, isExample]);

  useEffect(() => {
    setAccount(getLoggedInClient());
    document.title = 'Espaço de planejamento — CORVINUM';
  }, []);

  useEffect(() => {
    setServerStatus(null);
    if (isExample) return;
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 10000);
    getStatus({ signal: controller.signal })
      .then((status) => {
        if (active) setServerStatus(status);
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [isExample, statusCheck]);

  useEffect(() => {
    if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
  }, [currentChat?.messages, currentChatId]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') setSidebarOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  function updateChat(id, updater) {
    if (id === example.id) {
      setExample(updater);
      return;
    }
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((chat) => (chat.id === id ? updater(chat) : chat)),
    }));
  }

  function leaveExample() {
    setSearchParams(
      (params) => {
        const next = new URLSearchParams(params);
        next.delete('exemplo');
        return next;
      },
      { replace: true },
    );
  }

  function addChat() {
    const chat = newChatRecord();
    setState((prev) => ({ chats: [...prev.chats, chat], currentChatId: chat.id }));
    leaveExample();
    setSidebarOpen(false);
    textareaRef.current?.focus();
  }

  function switchChat(id) {
    leaveExample();
    setState((prev) => ({ ...prev, currentChatId: id }));
    setSidebarOpen(false);
  }

  function clearChats() {
    if (
      !window.confirm(
        'Excluir todos os projetos salvos neste navegador? Essa ação não pode ser desfeita.',
      )
    )
      return;
    const chat = newChatRecord();
    setState({ chats: [chat], currentChatId: chat.id });
    leaveExample();
    setPendingIds(new Set());
    setErrors({});
  }

  // Envia mensagens + contexto atual ao servidor. A resposta é sempre salva no
  // projeto que originou a chamada (pelo id), mesmo que a pessoa já tenha
  // trocado de conversa enquanto esperava.
  async function requestReply(id, messages, context) {
    setPendingIds((prev) => new Set(prev).add(id));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    try {
      const { reply, context: nextContext } = await getBotResponse(messages, context);
      updateChat(id, (chat) => ({
        ...chat,
        messages: [...chat.messages, { text: reply, sender: 'bot' }],
        context: nextContext,
      }));
    } catch (error) {
      // Em caso de erro (falha de rede ou resposta em formato inválido), o contexto anterior é preservado.
      setErrors((prev) => ({ ...prev, [id]: error.message }));
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  function doSend() {
    if (isExample) return;
    const project = currentChat;
    const message = project.draft.trim();
    if (!message || pendingIds.has(project.id)) return;
    const wasErroredUserTurn = project.messages.at(-1)?.sender === 'user';
    const nextMessages = wasErroredUserTurn
      ? project.messages.map((msg, index) =>
          index === project.messages.length - 1 ? { ...msg, text: message } : msg,
        )
      : [...project.messages, { text: message, sender: 'user' }];
    const nextTitle =
      project.title === 'Novo projeto'
        ? message.length > 42
          ? `${message.slice(0, 42)}…`
          : message
        : project.title;
    updateChat(project.id, (chat) => ({
      ...chat,
      title: nextTitle,
      draft: '',
      messages: nextMessages,
    }));
    requestReply(project.id, nextMessages, project.context);
  }

  function handleSubmit(event) {
    event.preventDefault();
    doSend();
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      doSend();
    }
  }

  function setDraft(value) {
    updateChat(currentChatId, (chat) => ({ ...chat, draft: value }));
  }

  function retry() {
    const project = currentChat;
    if (!pendingIds.has(project.id) && project.messages.at(-1)?.sender === 'user') {
      requestReply(project.id, project.messages, project.context);
    }
  }

  function openBriefing() {
    setBriefingChatId(currentChatId);
    setBriefingEdits(normalizeBriefingOverrides(currentChat.briefing));
    briefingDialogRef.current?.showModal();
  }

  function saveBriefing(event) {
    event.preventDefault();
    updateChat(briefingChatId, (chat) => ({ ...chat, briefing: briefingEdits }));
    briefingDialogRef.current?.close();
  }

  function downloadBriefing() {
    if (!briefingChat) return;
    updateChat(briefingChatId, (chat) => ({ ...chat, briefing: briefingEdits }));
    const values = resolveBriefingValues(briefingChat.context, briefingEdits);
    const content = buildBriefingText(
      `${briefingChat.id === example.id ? '[EXEMPLO FICTÍCIO] ' : ''}${briefingChat.title}`,
      values,
      briefingChat.context.pendencias,
    );
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'briefing-corvinum.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleLogout() {
    clearSession();
    window.location.href = '/login';
  }

  function openSettings() {
    settingsDialogRef.current?.showModal();
    if (!isExample) setStatusCheck((check) => check + 1);
  }

  const currentError = isExample ? '' : saveError || errors[currentChatId] || '';
  const showRetry =
    Boolean(errors[currentChatId]) && currentChat?.messages.at(-1)?.sender === 'user';
  const briefingValues = resolveBriefingValues(briefingChat?.context, briefingEdits);
  const briefingComplete = isBriefingComplete(briefingValues);

  return (
    <div className="app-body planning-app">
      <a className="skip" href="#planning-content">
        Pular para a conversa
      </a>
      <div className="app-shell">
        <aside className={`sidebar${sidebarOpen ? ' is-open' : ''}`} id="sidebar">
          <Link className="brand" to="/">
            <BrandLogo size={26} />
            <span className="brand-text">CORVINUM</span>
            <span className="brand-tagline">DA CONVERSA AO PROJETO</span>
          </Link>
          <button id="new-chat" className="button new-chat" onClick={addChat}>
            + Novo projeto
          </button>
          <p className="eyebrow">PROJETOS RECENTES</p>
          <nav className="tabs" aria-label="Projetos recentes">
            {chats.map((chat) => (
              <button
                key={chat.id}
                className={`tab${chat.id === currentChatId ? ' active' : ''}`}
                title={chat.title}
                aria-current={chat.id === currentChatId ? 'page' : undefined}
                onClick={() => switchChat(chat.id)}
              >
                {chat.title}
              </button>
            ))}
          </nav>
          <button className="text-link clear-chats" onClick={clearChats}>
            Excluir projetos recentes
          </button>
          <div className="sidebar-bottom">
            <Link to="/">Início ↗</Link>
            <Link to="/chat?exemplo=1" onClick={() => setSidebarOpen(false)}>
              Explorar exemplo
            </Link>
            <button onClick={openSettings}>Configurações</button>
            {account && (
              <p className="account-greeting">Olá, {account.nome?.split(' ')[0] || 'cliente'}.</p>
            )}
            {account && (
              <button className="text-link" onClick={handleLogout}>
                Sair
              </button>
            )}
            <p>Suas conversas ficam neste navegador.</p>
          </div>
        </aside>
        <button
          className="sidebar-backdrop"
          aria-label="Fechar menu"
          hidden={!sidebarOpen}
          onClick={() => setSidebarOpen(false)}
        />
        <main className="chat-main">
          <header className="chat-header">
            <div className="project-heading">
              <button
                id="sidebar-toggle"
                className="icon-button"
                aria-label="Abrir projetos"
                aria-controls="sidebar"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen((open) => !open)}
              >
                ☰
              </button>
              <div>
                <p className="eyebrow">SEU ESPAÇO DE PLANEJAMENTO</p>
                <h1>{currentChat.title}</h1>
              </div>
            </div>
            <button className="outline-button" onClick={openBriefing}>
              Abrir briefing ↗
            </button>
          </header>
          <nav className="planning-steps" aria-label="Etapas do planejamento">
            <button
              className="is-current"
              onClick={() =>
                isExample ? chatScrollRef.current?.focus() : textareaRef.current?.focus()
              }
            >
              <span>01</span> Conversa
            </button>
            <span aria-hidden="true">→</span>
            <button onClick={openBriefing}>
              <span>02</span> Briefing
            </button>
            <span aria-hidden="true">→</span>
            <button onClick={() => referencesDialogRef.current?.showModal()}>
              <span>03</span> Referências
            </button>
            <span aria-hidden="true">→</span>
            <button onClick={() => handoffDialogRef.current?.showModal()}>
              <span>04</span> Arquiteto
            </button>
          </nav>
          {isExample && (
            <div className="example-banner" role="status">
              <div>
                <strong>PROJETO DE EXEMPLO</strong>
                <p>
                  Conversa e dados fictícios para explorar os entregáveis. Esta amostra não entra
                  nos seus projetos.
                </p>
              </div>
              <button className="text-link" onClick={addChat}>
                Começar o meu ↗
              </button>
            </div>
          )}
          {!isExample && serverStatus && (!serverStatus.ok || !serverStatus.hasKey) && (
            <div className="service-notice" role="status">
              <p>
                <strong>A conversa com IA está indisponível no momento.</strong> Você pode editar
                seu briefing e explorar os entregáveis de um exemplo.
              </p>
              <Link to="/chat?exemplo=1" className="text-link">
                Explorar projeto de exemplo ↗
              </Link>
            </div>
          )}
          <div className="chat-scroll" id="planning-content" ref={chatScrollRef} tabIndex={-1}>
            {currentChat.messages.length === 0 && (
              <section className="welcome">
                <p className="eyebrow">01 / O PRIMEIRO PASSO É OUVIR</p>
                <h2>
                  Um espaço começa
                  <br /> com uma <em>conversa.</em>
                </h2>
                <p>
                  O que você quer transformar? Conte a sua ideia. Vamos organizar necessidades,
                  prioridades e referências para o próximo encontro com o arquiteto.
                </p>
                <div className="suggestions">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setDraft(suggestion);
                        textareaRef.current?.focus();
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </section>
            )}
            <div
              className="chat-messages"
              role="log"
              aria-live="polite"
              aria-label="Mensagens do projeto"
            >
              {currentChat.messages.map((msg, index) => (
                <div
                  key={index}
                  className={`message ${msg.sender === 'user' ? 'user' : 'bot'}-message`}
                >
                  <span className="message-label">
                    {msg.sender === 'user'
                      ? isExample
                        ? 'CLIENTE · EXEMPLO'
                        : 'VOCÊ'
                      : 'CORVINUM'}
                  </span>
                  <span
                    className="message-body"
                    dangerouslySetInnerHTML={{ __html: renderFormattedText(msg.text) }}
                  />
                </div>
              ))}
            </div>
            {pendingIds.has(currentChatId) && (
              <p className="loading" role="status">
                Pensando...
              </p>
            )}
          </div>
          <div className="composer-area">
            {currentError && (
              <p className="error" role="alert">
                {currentError}
              </p>
            )}
            {showRetry && (
              <button className="text-link" onClick={retry}>
                Tentar novamente
              </button>
            )}
            {isExample ? (
              <div className="example-actions">
                <p>
                  Da conversa ao briefing.
                  <br />
                  <strong>Explore os próximos passos deste exemplo.</strong>
                </p>
                <button className="button" onClick={openBriefing}>
                  Ver briefing ↗
                </button>
                <button
                  className="outline-button"
                  onClick={() => referencesDialogRef.current?.showModal()}
                >
                  Ver referências
                </button>
              </div>
            ) : (
              <form className="chat-input" onSubmit={handleSubmit}>
                <label className="sr-only" htmlFor="user-input">
                  Sua mensagem
                </label>
                <textarea
                  id="user-input"
                  ref={textareaRef}
                  rows={2}
                  maxLength={12000}
                  placeholder="Descreva sua ideia ou necessidade..."
                  value={currentChat.draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <button
                  className="button send-button"
                  aria-label="Enviar mensagem"
                  type="submit"
                  disabled={pendingIds.has(currentChatId) || !currentChat.draft.trim()}
                >
                  ↑
                </button>
              </form>
            )}
            <p className="disclaimer">
              A Corvinum pode cometer erros. As decisões técnicas finais devem ser validadas por um
              profissional.
            </p>
          </div>
        </main>
      </div>

      <dialog className="planning-dialog" ref={briefingDialogRef} aria-labelledby="briefing-title">
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">CORVINUM / DOCUMENTO DE PARTIDA</p>
            <h2 id="briefing-title">Seu projeto, em palavras.</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Fechar briefing"
            onClick={() => briefingDialogRef.current?.close()}
          >
            ×
          </button>
        </div>
        <p className="muted">
          O briefing acompanha as informações da conversa. Os campos que você editar ficam
          preservados; use “Usar conversa” para voltar ao preenchimento automático.
        </p>
        {briefingChatId === example.id && (
          <p className="example-label">EXEMPLO FICTÍCIO · edições nesta amostra são temporárias</p>
        )}
        {!briefingComplete && (
          <p id="briefing-hint">
            Este briefing é preliminar. Você pode baixá-lo agora e completar as informações depois.
          </p>
        )}
        <form id="briefing-form" onSubmit={saveBriefing}>
          <div className="briefing-fields">
            {BRIEFING_FIELDS.map(({ key, label }, index) => (
              <div key={key}>
                <label htmlFor={`briefing-${index}`}>
                  {label}
                  {key === 'observacoes' ? ' (opcional)' : ''}
                  <textarea
                    name={key}
                    id={`briefing-${index}`}
                    rows={2}
                    placeholder="Não informado"
                    value={briefingValues[key]}
                    onChange={(event) =>
                      setBriefingEdits((prev) => ({ ...prev, [key]: event.target.value }))
                    }
                  />
                </label>
                {Object.hasOwn(briefingEdits, key) && key !== 'observacoes' && (
                  <button
                    type="button"
                    className="briefing-reset"
                    onClick={() =>
                      setBriefingEdits((prev) => {
                        const next = { ...prev };
                        delete next[key];
                        return next;
                      })
                    }
                  >
                    Usar conversa
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="dialog-actions">
            <button type="button" className="outline-button" onClick={downloadBriefing}>
              Baixar texto
            </button>
            <button className="button" type="submit">
              Salvar briefing
            </button>
          </div>
        </form>
      </dialog>

      <dialog
        className="planning-dialog references-dialog"
        ref={referencesDialogRef}
        aria-labelledby="references-title"
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">03 / UM REPERTÓRIO EM COMUM</p>
            <h2 id="references-title">Referências conceituais</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Fechar referências"
            onClick={() => referencesDialogRef.current?.close()}
          >
            ×
          </button>
        </div>
        <ContextReferences context={currentChat.context} isExample={isExample} />
        <div className="dialog-actions">
          <button className="button" onClick={() => referencesDialogRef.current?.close()}>
            Voltar à conversa
          </button>
        </div>
      </dialog>

      <dialog
        className="planning-dialog handoff-dialog"
        ref={handoffDialogRef}
        aria-labelledby="handoff-title"
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">04 / A CRIAÇÃO CONTINUA</p>
            <h2 id="handoff-title">O próximo passo é com o arquiteto.</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Fechar próximos passos"
            onClick={() => handoffDialogRef.current?.close()}
          >
            ×
          </button>
        </div>
        <p className="muted">
          Leve o briefing para o profissional de sua escolha. Ele vai aprofundar as necessidades,
          conferir medidas e desenvolver as soluções do projeto com você.
        </p>
        <ol className="handoff-list">
          <li>
            <span>01</span>
            <div>
              <strong>Revise as informações</strong>
              <p>Confira o que foi levantado e destaque as dúvidas que continuam abertas.</p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <strong>Guarde o briefing</strong>
              <p>Baixe o documento em texto para compartilhar com o seu arquiteto.</p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <strong>Converse sobre as possibilidades</strong>
              <p>Use as referências conceituais para explicar o que você imagina para o espaço.</p>
            </div>
          </li>
        </ol>
        <div className="dialog-actions">
          <button
            className="button"
            onClick={() => {
              handoffDialogRef.current?.close();
              openBriefing();
            }}
          >
            Revisar e baixar briefing ↗
          </button>
        </div>
      </dialog>

      <dialog ref={settingsDialogRef} aria-labelledby="settings-title">
        <div className="dialog-heading">
          <h2 id="settings-title">Configurações</h2>
          <button
            className="icon-button"
            aria-label="Fechar configurações"
            onClick={() => settingsDialogRef.current?.close()}
          >
            ×
          </button>
        </div>
        <p>
          Seus projetos ficam salvos apenas neste navegador. Use “Baixar texto” no briefing sempre
          que quiser guardar uma cópia em outro lugar.
        </p>
        <p>
          {isExample &&
            'Este projeto de exemplo pode ser explorado sem conexão com os serviços de conversa e cadastro.'}
          {!isExample && serverStatus === null && 'Verificando conexão com o servidor...'}
          {serverStatus?.ok &&
            serverStatus.hasKey &&
            'O servidor respondeu e possui uma credencial de IA configurada. A disponibilidade da conversa é confirmada ao enviar uma mensagem.'}
          {serverStatus?.ok &&
            !serverStatus.hasKey &&
            'O servidor respondeu. A integração de IA ainda precisa ser configurada pela equipe.'}
          {serverStatus &&
            !serverStatus.ok &&
            'O servidor está indisponível no momento. Tente novamente em alguns instantes.'}
        </p>
        {serverStatus?.ok && (
          <p>
            {serverStatus.hasMail
              ? 'O envio de e-mail possui configuração. A entrega de códigos depende do serviço de e-mail.'
              : 'O envio de códigos por e-mail ainda precisa ser configurado pela equipe.'}
          </p>
        )}
        <p>
          Sua conta é simulada localmente neste navegador. Use “Sair”, na barra lateral, para trocar
          de conta.
        </p>
      </dialog>
    </div>
  );
}
