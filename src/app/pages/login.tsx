import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { Eye, EyeOff, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { marketplaceErrorMessage, useAccount, useAccountActions } from '@/hooks/use-marketplace';
import { Button } from '@/components/ui/button';
import { readAuthBackgroundPath } from '@/lib/auth-background';

type AuthMode = 'login' | 'register';
type ReturnPath = '/' | '/favoritos' | '/carrinho' | '/pagamento' | '/perfil' | '/perfil/ofertas' | '/perfil/carteiras' | '/perfil/atividade' | '/perfil/lista-de-interesse' | '/perfil/arquivos-baixados' | '/perfil/suporte';
const demoAccounts = [
  { id: 'demo-aurora', name: 'Aurora' },
  { id: 'demo-igor', name: 'Igor' },
] as const;

interface AuthPageProps {
  mode: AuthMode;
  returnTo: ReturnPath;
}

const fieldClass = 'h-[50px] w-full rounded-[10px] border border-[#4A2B1E] bg-transparent px-4 text-body-14-regular-22 text-[#F3E9DD] placeholder:text-[#B58A51] focus-visible:border-[#D68C4B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68C4B]/40 md:h-10 md:rounded-[5px]';

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  autoComplete,
  invalid,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  invalid?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{label}</label>
      <input
        id={id}
        name={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        required
        minLength={8}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={`${fieldClass} pr-12`}
      />
      <button
        type="button"
        className="absolute inset-y-0 right-3 grid size-8 place-items-center self-center rounded-md text-[#B58A51] hover:text-[#D68C4B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68C4B]"
        aria-label={visible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
      </button>
    </div>
  );
}

function SocialOptions() {
  return (
    <section aria-label="Outras formas de acesso" className="mt-10 w-full md:mt-6">
      <div className="flex h-4 items-center gap-3 text-caption-12-regular-16 text-[#F3E9DD] md:-mx-20 md:gap-3">
        <span aria-hidden="true" className="h-px flex-1 bg-[#4A2B1E]" />
        <span>Ou continue com</span>
        <span aria-hidden="true" className="h-px flex-1 bg-[#4A2B1E]" />
      </div>
      <div className="mt-3 grid gap-4 md:gap-3">
        <Button type="button" variant="outline" disabled title="Indisponível nesta demonstração" className="h-10 rounded-[6px] border-[#4A2B1E] text-[#D2B78F] disabled:opacity-100">
          <span aria-hidden="true" className="font-sans text-[18px] font-bold text-[#4285F4]">G</span>
          Continuar com Google
        </Button>
        <Button type="button" variant="outline" disabled title="Indisponível nesta demonstração" className="h-10 rounded-[6px] border-[#4A2B1E] text-[#D2B78F] disabled:opacity-100">
          <span aria-hidden="true" className="font-sans text-[21px] font-bold leading-none text-[#4267B2]">f</span>
          Continuar com Facebook
        </Button>
      </div>
    </section>
  );
}

function AccountPage({ mode, returnTo }: AuthPageProps) {
  const navigate = useNavigate();
  const account = useAccount();
  const { login, register, logout } = useAccountActions();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [formError, setFormError] = useState('');
  const [forgotNotice, setForgotNotice] = useState(false);
  const isRegister = mode === 'register';
  const mutationError = isRegister ? register.error : login.error;
  const isPending = isRegister ? register.isPending : login.isPending;
  const errorMessage = mutationError
    ? marketplaceErrorMessage(mutationError, isRegister ? 'Não foi possível criar sua conta.' : 'Não foi possível entrar.')
    : '';

  function restoreAfterAuth() {
    if (returnTo !== '/') {
      void navigate({ to: returnTo });
      return;
    }

    const backgroundPath = readAuthBackgroundPath();
    if (backgroundPath === '/') void navigate({ to: '/', search: {} });
    else window.location.assign(backgroundPath);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    setForgotNotice(false);

    if (isRegister && password !== confirmation) {
      setFormError('As senhas não coincidem. Confira os dois campos.');
      return;
    }

    const onSuccess = () => restoreAfterAuth();
    if (isRegister) register.mutate({ name: name.trim(), email: email.trim(), password }, { onSuccess });
    else login.mutate({ email: email.trim(), password }, { onSuccess });
  }

  function close() {
    const backgroundPath = readAuthBackgroundPath();
    if (backgroundPath === '/') void navigate({ to: '/', search: {} });
    else window.location.assign(backgroundPath);
  }

  const mobileTitle = isRegister ? 'Criar perfil de colecionador' : 'Entrar';
  const desktopDescription = isRegister
    ? 'Crie seu perfil de colecionador e conecte uma carteira quando quiser.'
    : 'Entre para gerenciar sua carteira, coleção e perfil de criador.';

  return (
    <div className="fixed inset-0 z-50 overflow-x-hidden overflow-y-auto overscroll-y-contain bg-[#140D0A] text-[#F3E9DD] md:grid md:place-items-center md:bg-transparent md:px-4 md:py-6">
      <section
        aria-label={isRegister ? 'Criar conta' : 'Entrar na Kurio'}
        className={`relative mx-auto flex h-max min-h-svh w-full max-w-[414px] flex-col overflow-visible rounded-[40px] bg-[#140D0A] px-7 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[128px] md:h-auto md:min-h-0 md:w-[500px] md:max-w-[500px] md:overflow-hidden md:rounded-[10px] md:bg-[#24150F] md:px-20 md:pb-[26px] md:pt-0 ${isRegister ? 'md:min-h-[656px]' : 'md:min-h-[600px]'}`}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Fechar janela de acesso"
          className="absolute right-3 top-3 hidden size-8 place-items-center rounded-md text-[#D68C4B] hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68C4B] md:grid"
        >
          <X aria-hidden="true" size={18} />
        </button>

        <header className="text-center md:pt-12">
          <div className="font-mono text-[32px] font-bold leading-[42px] tracking-[0.08em] text-[#F3E9DD] md:hidden">KURIO</div>
          <h1 className="mt-[82px] text-heading-20-bold text-[#F3E9DD] md:hidden">{mobileTitle}</h1>
          <nav aria-label="Acesso à conta" className="hidden items-center justify-center gap-2 font-mono text-[20px] leading-5 md:flex">
            <Link to="/entrar" search={{ retorno: returnTo }} aria-current={!isRegister ? 'page' : undefined} className={!isRegister ? 'text-[#E49A53]' : 'text-[#F3E9DD] hover:text-[#E49A53]'}>
              Entrar
            </Link>
            <span aria-hidden="true" className="h-5 w-px bg-[#A27852]" />
            <Link to="/cadastro" search={{ retorno: returnTo }} aria-current={isRegister ? 'page' : undefined} className={isRegister ? 'text-[#E49A53]' : 'text-[#F3E9DD] hover:text-[#E49A53]'}>
              Criar conta
            </Link>
          </nav>
          <p className="mx-auto mt-10 hidden max-w-[404px] text-center text-caption-12-regular-16 text-[#F3E9DD] md:block">{desktopDescription}</p>
        </header>

        <main className="mt-[34px] md:mt-6">
          {account.data ? (
            <div className="grid gap-4 rounded-[10px] border border-[#4A2B1E] p-4 md:rounded-[5px]" role="status">
              <p className="text-body-14-regular-22">Sessão ativa para <strong>{account.data.account.name}</strong>.</p>
              <Button type="button" variant="outline" disabled={logout.isPending} onClick={() => logout.mutate()} className="h-[50px] md:h-11">
                {logout.isPending ? 'Saindo…' : 'Sair desta conta'}
              </Button>
              {logout.isError && <p role="alert" className="text-caption-12-regular-16 text-[#F3A08B]">Não foi possível sair. Tente novamente.</p>}
            </div>
          ) : (
            <>
              {account.isError && <p role="alert" className="mb-3 text-caption-12-regular-16 text-[#F3A08B]">Não foi possível verificar a sessão. Você ainda pode tentar entrar.</p>}
              <form onSubmit={submit} noValidate={false} className="grid gap-3">
                {isRegister && (
                  <div>
                    <label htmlFor="auth-name" className="sr-only">Nome de usuário</label>
                    <input
                      id="auth-name"
                      name="name"
                      type="text"
                      autoComplete="nickname"
                      minLength={2}
                      maxLength={40}
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Nome de usuário"
                      className={`${fieldClass} text-left`}
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="auth-email" className="sr-only">E-mail</label>
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={isRegister ? 'Digite seu e-mail' : 'contato@email.com'}
                    className={fieldClass}
                  />
                </div>
                <PasswordField id="auth-password" label="Senha" placeholder={isRegister ? 'Senha' : '***********'} value={password} onChange={setPassword} autoComplete={isRegister ? 'new-password' : 'current-password'} />
                {isRegister && (
                  <div>
                    <PasswordField id="auth-confirm-password" label="Confirmar senha" placeholder="Confirmar senha" value={confirmation} onChange={setConfirmation} autoComplete="new-password" invalid={Boolean(formError)} />
                    {formError && <span id="auth-confirm-password-error" className="sr-only">{formError}</span>}
                  </div>
                )}
                {!isRegister && (
                  <button type="button" onClick={() => setForgotNotice(true)} className="justify-self-end text-caption-13-medium text-[#E49A53] hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68C4B]">
                    Esqueceu a senha?
                  </button>
                )}

                {(formError || errorMessage || forgotNotice) && (
                  <p role={forgotNotice ? 'status' : 'alert'} aria-live="polite" className="text-caption-12-regular-16 text-[#F3A08B]">
                    {formError || errorMessage || 'A recuperação de senha não está disponível nesta demonstração.'}
                  </p>
                )}

                <Button type="submit" disabled={isPending} className="mt-7 h-[60px] rounded-[10px] text-[16px] font-bold md:mt-3 md:h-[45px] md:rounded-[5px]">
                  {isPending ? (isRegister ? 'Criando conta…' : 'Entrando…') : isRegister ? <><span className="md:hidden">Criar perfil</span><span className="hidden md:inline">Criar conta</span></> : 'Entrar'}
                </Button>
              </form>
              <SocialOptions />
              {!isRegister && (
                <div aria-label="Contas de demonstração" className="mt-4 flex justify-center gap-2 md:mt-3">
                  {demoAccounts.map((demo) => (
                    <Button
                      key={demo.id}
                      type="button"
                      variant="ghost"
                      disabled={login.isPending}
                      onClick={() => login.mutate(demo.id, { onSuccess: restoreAfterAuth })}
                      className="h-8 px-2 text-[11px] text-[#B58A51] hover:text-[#E49A53]"
                    >
                      Entrar como {demo.name}
                    </Button>
                  ))}
                </div>
              )}
            </>
          )}
        </main>

        <div className="mt-8 text-center text-body-14-regular-22 text-[#D2B78F] md:mt-auto md:pb-1">
          {isRegister ? (
            <p>Já tem uma conta? <Link to="/entrar" search={{ retorno: returnTo }} className="hover:text-[#E49A53] focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68C4B]">Entre</Link></p>
          ) : (
            <p>Novo na Kurio? <Link to="/cadastro" search={{ retorno: returnTo }} className="hover:text-[#E49A53] focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68C4B]">Crie uma conta</Link></p>
          )}
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[10px] bg-[#D68C4B] md:block" />
      </section>
    </div>
  );
}

export function LoginPage() {
  const { retorno } = useSearch({ from: '/entrar' });
  return <AccountPage mode="login" returnTo={retorno} />;
}

export function RegisterPage() {
  const { retorno } = useSearch({ from: '/cadastro' });
  return <AccountPage mode="register" returnTo={retorno} />;
}
