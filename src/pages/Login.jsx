import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { sendVerificationCode, verifyVerificationCode } from '../lib/auth.js';
import { getClients, getLoggedInClient, saveClients, setSession } from '../lib/storage.js';
import '../styles/account.css';

export default function Login() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const loginFormRef = useRef(null);

  const [tab, setTab] = useState(hash === '#criar-conta' ? 'signup' : 'login');
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');
  const [signupError, setSignupError] = useState('');
  const [cep, setCep] = useState('');
  const [telefone, setTelefone] = useState('');

  // Passo de verificação por e-mail dentro do cadastro: 'form' (preenchendo)
  // ou 'verify' (aguardando o código enviado por e-mail).
  const [signupStep, setSignupStep] = useState('form');
  const [pendingSignup, setPendingSignup] = useState(null);
  const [sendingCode, setSendingCode] = useState(false);
  const [verifyCodeValue, setVerifyCodeValue] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verifyInfo, setVerifyInfo] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    document.title = 'Seu espaço de criação — CORVINUM';
    if (getLoggedInClient()) navigate('/chat', { replace: true });
  }, [navigate]);

  useEffect(() => {
    setTab(hash === '#criar-conta' ? 'signup' : 'login');
  }, [hash]);

  function selectTab(next) {
    setTab(next);
    navigate(
      { pathname: '/login', hash: next === 'signup' ? '#criar-conta' : '#entrar' },
      { replace: true },
    );
    if (next === 'login') {
      setLoginSuccess('');
      setLoginError('');
    } else setSignupError('');
  }

  function handleTabKeyDown(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? 'login'
        : event.key === 'End'
          ? 'signup'
          : tab === 'login'
            ? 'signup'
            : 'login';
    selectTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  function handleCepChange(event) {
    setCep(
      event.target.value
        .replace(/\D/g, '')
        .slice(0, 8)
        .replace(/^(\d{5})(\d)/, '$1-$2'),
    );
  }

  function handleTelefoneChange(event) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 11);
    if (!digits) {
      setTelefone('');
      return;
    }
    if (digits.length <= 2) {
      setTelefone(`(${digits}`);
      return;
    }
    const ddd = digits.slice(0, 2);
    const rest = digits.slice(2);
    const splitAt = rest.length > 4 ? rest.length - 4 : rest.length;
    setTelefone(
      rest.length > splitAt
        ? `(${ddd}) ${rest.slice(0, splitAt)}-${rest.slice(splitAt)}`
        : `(${ddd}) ${rest}`,
    );
  }

  function handleLoginSubmit(event) {
    event.preventDefault();
    setLoginError('');
    const data = new FormData(event.target);
    const email = data.get('email').trim().toLowerCase();
    const senha = data.get('senha');
    const client = getClients().find(
      (candidate) => candidate.email === email && candidate.senha === senha,
    );
    if (!client) {
      setLoginError('E-mail ou senha incorretos.');
      return;
    }
    setSession(client.id);
    if (!getLoggedInClient()) {
      setLoginError(
        'Não foi possível salvar a sessão. Permita o armazenamento neste navegador e tente novamente.',
      );
      return;
    }
    navigate('/chat');
  }

  // Primeiro passo do cadastro: valida os dados e pede à Corvinum para enviar
  // um código de verificação por e-mail. A conta só é criada depois que o
  // código é confirmado (handleVerifySubmit).
  async function handleSignupSubmit(event) {
    event.preventDefault();
    setSignupError('');
    const data = new FormData(event.target);
    const email = data.get('email').trim().toLowerCase();
    if (getClients().some((candidate) => candidate.email === email)) {
      setSignupError('Já existe uma conta com este e-mail. Use a aba "Entrar" para acessar.');
      return;
    }
    const signupData = {
      nome: data.get('nome').trim(),
      email,
      senha: data.get('senha'),
      telefone: data.get('telefone').trim(),
      cep: data.get('cep').trim(),
      moradia: data.get('moradia'),
      comodos: Number(data.get('comodos')),
      reformada: data.get('reformada'),
      objetivo: data.get('objetivo'),
      orcamento: data.get('orcamento'),
      observacoes: data.get('observacoes').trim(),
    };
    setSendingCode(true);
    try {
      await sendVerificationCode(email);
      setPendingSignup(signupData);
      setVerifyCodeValue('');
      setVerifyError('');
      setVerifyInfo('');
      setSignupStep('verify');
    } catch (error) {
      setSignupError(error.message);
    } finally {
      setSendingCode(false);
    }
  }

  // Segundo passo: confirma o código e só então salva a conta de verdade.
  async function handleVerifySubmit(event) {
    event.preventDefault();
    setVerifyError('');
    setVerifying(true);
    try {
      await verifyVerificationCode(pendingSignup.email, verifyCodeValue);
      const clients = getClients();
      clients.push({
        id: crypto.randomUUID(),
        ...pendingSignup,
        criadoEm: new Date().toISOString(),
      });
      if (!saveClients(clients)) {
        setVerifyError('Não foi possível salvar sua conta neste navegador.');
        return;
      }
      const email = pendingSignup.email;
      setPendingSignup(null);
      setSignupStep('form');
      setVerifyCodeValue('');
      document.getElementById('signup-form')?.reset();
      setCep('');
      setTelefone('');
      selectTab('login');
      setLoginSuccess(
        'Conta criada e verificada com sucesso! Entre com seu e-mail e senha para continuar.',
      );
      if (loginFormRef.current) loginFormRef.current.elements.email.value = email;
    } catch (error) {
      setVerifyError(error.message);
    } finally {
      setVerifying(false);
    }
  }

  async function handleResendCode() {
    setVerifyError('');
    setVerifyInfo('');
    setSendingCode(true);
    try {
      await sendVerificationCode(pendingSignup.email);
      setVerifyInfo('Enviamos um novo código para o seu e-mail.');
    } catch (error) {
      setVerifyError(error.message);
    } finally {
      setSendingCode(false);
    }
  }

  function handleCancelVerify() {
    // Mantém pendingSignup para reaparecer nos campos do formulário (defaultValue) —
    // só é limpo de fato quando a conta é criada com sucesso.
    setSignupStep('form');
    setVerifyCodeValue('');
    setVerifyError('');
    setVerifyInfo('');
  }

  return (
    <div className="account-page">
      <a className="skip" href="#login-content">
        Pular para o conteúdo
      </a>
      <header className="account-header">
        <Link className="brand" to="/">
          <BrandLogo size={30} />
          <span className="brand-text">CORVINUM</span>
        </Link>
        <Link className="account-back" to="/">
          Voltar ao site <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <main className="account-layout" id="login-content">
        <section className="account-intro" aria-labelledby="account-heading">
          <p className="account-eyebrow">DA CONVERSA AO BRIEFING</p>
          <h1 id="account-heading">
            O próximo espaço começa com uma <em>boa conversa.</em>
          </h1>
          <p className="account-lead">
            Reúna desejos, necessidades e possibilidades. Deixe mais espaço para a sua criatividade.
          </p>
          <div className="account-drawing" aria-hidden="true">
            <span className="account-drawing-tag">ESTUDO INICIAL / 01</span>
            <svg viewBox="0 0 440 210" fill="none">
              <g stroke="currentColor" strokeWidth="1.2">
                <path d="M30 165 172 89l215 53-146 57L30 165Z M30 165V73l142-51 215 56v64 M172 22v67 M241 199v-94L30 73 M241 105l146-27 M82 151V87l92 23v62 M174 110l49-24 M279 184v-67l69-25v64" />
                <path
                  d="M30 73 172 89 241 105 M98 179v-50l41 10v48 M304 107v53l44-4 M279 152l25 8 M335 74V37l-39-10v37"
                  opacity=".45"
                />
                <path
                  d="M9 181 231 218 M396 155l-144 57 M14 68v99 M173 10l218 58"
                  strokeDasharray="3 5"
                  opacity=".4"
                />
              </g>
              <circle cx="172" cy="89" r="4" fill="currentColor" />
            </svg>
            <span className="account-drawing-caption">Toda ideia merece um ponto de partida.</span>
          </div>
          <ol className="account-flow">
            <li>
              <span>01</span>
              <div>
                <strong>Converse</strong>
                <p>Um atendimento guiado, em linguagem natural.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>Organize</strong>
                <p>Um briefing para revisar e amadurecer.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>Explore</strong>
                <p>Referências conceituais para inspirar o projeto.</p>
              </div>
            </li>
          </ol>
        </section>
        <div className="account-card">
          <div
            className="account-tabs"
            role="tablist"
            aria-label="Acesso à conta"
            onKeyDown={handleTabKeyDown}
          >
            <button
              id="tab-login"
              type="button"
              className={tab === 'login' ? 'active' : ''}
              role="tab"
              tabIndex={tab === 'login' ? 0 : -1}
              aria-selected={tab === 'login'}
              aria-controls="panel-login"
              onClick={() => selectTab('login')}
            >
              Entrar
            </button>
            <button
              id="tab-signup"
              type="button"
              className={tab === 'signup' ? 'active' : ''}
              role="tab"
              tabIndex={tab === 'signup' ? 0 : -1}
              aria-selected={tab === 'signup'}
              aria-controls="panel-signup"
              onClick={() => selectTab('signup')}
            >
              Criar conta
            </button>
          </div>
          <section
            id="panel-login"
            className="account-panel"
            role="tabpanel"
            aria-labelledby="tab-login"
            hidden={tab !== 'login'}
          >
            <p className="account-eyebrow">BEM-VINDO DE VOLTA</p>
            <h2>Seu espaço de criação.</h2>
            <p className="account-muted">
              Entre para continuar sua conversa e desenvolver o briefing.
            </p>
            {loginSuccess && (
              <p className="account-success" role="status">
                {loginSuccess}
              </p>
            )}
            {loginError && (
              <p className="account-error" role="alert">
                {loginError}
              </p>
            )}
            <form
              id="login-form"
              className="account-form"
              ref={loginFormRef}
              onSubmit={handleLoginSubmit}
            >
              <label>
                E-mail
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="voce@escritorio.com.br"
                />
              </label>
              <label>
                Senha
                <PasswordField name="senha" autoComplete="current-password" />
              </label>
              <button className="account-button" type="submit">
                Entrar no meu espaço <span aria-hidden="true">↗</span>
              </button>
            </form>
            <p className="account-note">
              Demonstração acadêmica. A conta é salva neste navegador; use dados de teste. O e-mail
              é usado para enviar o código de verificação.
            </p>
          </section>

          <section
            id="panel-signup"
            className="account-panel"
            role="tabpanel"
            aria-labelledby="tab-signup"
            hidden={tab !== 'signup'}
          >
            <p className="account-eyebrow">UM NOVO PONTO DE PARTIDA</p>
            <h2>{signupStep === 'verify' ? 'Confira seu e-mail.' : 'Vamos começar?'}</h2>

            {signupStep === 'form' && (
              <>
                <p className="account-muted">
                  Crie seu acesso e conte sobre um primeiro espaço. Você poderá aprofundar as ideias
                  na conversa.
                </p>
                {signupError && (
                  <p className="account-error" role="alert">
                    {signupError}
                  </p>
                )}
                <form id="signup-form" className="account-form" onSubmit={handleSignupSubmit}>
                  <div className="account-fields">
                    <label>
                      Nome completo
                      <input
                        type="text"
                        name="nome"
                        required
                        autoComplete="name"
                        defaultValue={pendingSignup?.nome}
                      />
                    </label>
                    <label>
                      E-mail
                      <input
                        type="email"
                        name="email"
                        required
                        autoComplete="email"
                        defaultValue={pendingSignup?.email}
                      />
                    </label>
                    <label>
                      Senha
                      <PasswordField
                        name="senha"
                        autoComplete="new-password"
                        defaultValue={pendingSignup?.senha}
                      />
                    </label>
                    <label>
                      Telefone
                      <input
                        type="tel"
                        name="telefone"
                        required
                        placeholder="(11) 91234-5678"
                        autoComplete="tel"
                        value={telefone}
                        onChange={handleTelefoneChange}
                      />
                    </label>
                    <label>
                      CEP
                      <input
                        type="text"
                        name="cep"
                        required
                        placeholder="00000-000"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        value={cep}
                        onChange={handleCepChange}
                      />
                    </label>
                    <label>
                      Você mora em
                      <select name="moradia" required defaultValue={pendingSignup?.moradia ?? ''}>
                        <option value="" disabled>
                          Selecione
                        </option>
                        <option value="casa">Casa</option>
                        <option value="apartamento">Apartamento</option>
                        <option value="outro">Outro</option>
                      </select>
                    </label>
                    <label>
                      Quantos cômodos tem o espaço?
                      <input
                        type="number"
                        name="comodos"
                        min={1}
                        max={50}
                        required
                        defaultValue={pendingSignup?.comodos}
                      />
                    </label>
                    <label>
                      O espaço já foi reformado?
                      <select
                        name="reformada"
                        required
                        defaultValue={pendingSignup?.reformada ?? ''}
                      >
                        <option value="" disabled>
                          Selecione
                        </option>
                        <option value="sim">Sim, totalmente</option>
                        <option value="parcial">Parcialmente</option>
                        <option value="nao">Não, nunca</option>
                      </select>
                    </label>
                    <label>
                      Qual o objetivo principal?
                      <select name="objetivo" required defaultValue={pendingSignup?.objetivo ?? ''}>
                        <option value="" disabled>
                          Selecione
                        </option>
                        <option value="reforma-total">Reforma total</option>
                        <option value="reforma-parcial">Reforma parcial</option>
                        <option value="projeto-novo">Projeto novo (construção)</option>
                        <option value="decoracao">Apenas decoração</option>
                      </select>
                    </label>
                    <label>
                      Orçamento aproximado
                      <select
                        name="orcamento"
                        required
                        defaultValue={pendingSignup?.orcamento ?? ''}
                      >
                        <option value="" disabled>
                          Selecione
                        </option>
                        <option value="ate-20k">Até R$ 20.000</option>
                        <option value="20k-50k">R$ 20.000 – R$ 50.000</option>
                        <option value="50k-150k">R$ 50.000 – R$ 150.000</option>
                        <option value="acima-150k">Acima de R$ 150.000</option>
                        <option value="a-definir">Ainda não sei</option>
                      </select>
                    </label>
                  </div>
                  <label>
                    Observações (opcional)
                    <textarea
                      name="observacoes"
                      rows={3}
                      placeholder="O que tornaria esse espaço especial para você?"
                      defaultValue={pendingSignup?.observacoes}
                    />
                  </label>
                  <button className="account-button" type="submit" disabled={sendingCode}>
                    {sendingCode ? 'Enviando código...' : 'Receber código por e-mail'}{' '}
                    <span aria-hidden="true">↗</span>
                  </button>
                </form>
                <p className="account-note">
                  Confirme o código de 6 dígitos enviado ao seu e-mail para concluir. A conta desta
                  demonstração é salva neste navegador; use dados de teste e uma senha exclusiva.
                </p>
              </>
            )}

            {signupStep === 'verify' && (
              <>
                <p className="account-muted">
                  Enviamos um código para <strong>{pendingSignup?.email}</strong>. Confira sua caixa
                  de entrada e a pasta de spam.
                </p>
                {verifyInfo && (
                  <p className="account-success" role="status">
                    {verifyInfo}
                  </p>
                )}
                {verifyError && (
                  <p className="account-error" role="alert">
                    {verifyError}
                  </p>
                )}
                <form className="account-form" onSubmit={handleVerifySubmit}>
                  <label>
                    Código de verificação
                    <input
                      className="account-code"
                      type="text"
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      autoFocus
                      autoComplete="one-time-code"
                      placeholder="000000"
                      value={verifyCodeValue}
                      onChange={(event) =>
                        setVerifyCodeValue(event.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                    />
                  </label>
                  <div className="account-verify-actions">
                    <button
                      className="account-button"
                      type="submit"
                      disabled={verifying || verifyCodeValue.length !== 6}
                    >
                      {verifying ? 'Confirmando...' : 'Confirmar e criar conta'}
                    </button>
                    <button
                      className="account-link"
                      type="button"
                      onClick={handleResendCode}
                      disabled={sendingCode || verifying}
                    >
                      {sendingCode ? 'Enviando...' : 'Reenviar código'}
                    </button>
                    <button
                      className="account-link"
                      type="button"
                      onClick={handleCancelVerify}
                      disabled={verifying || sendingCode}
                    >
                      Voltar e editar dados
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
