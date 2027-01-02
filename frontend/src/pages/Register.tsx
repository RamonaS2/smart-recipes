import { Link } from 'react-router-dom';
import { useRegistration } from '../services/useRegistration';
import Icon from '../components/Icon';
import WaitNotice from '../components/WaitNotice';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  validEmail,
  cancelLogin,
  registerRequest,
} from '../services/authService';

/**
 * Componente da tela de Cadastro.
 * Permite que novos usuários criem uma conta e depois entrem com a senha.
 * @returns {JSX.Element} Página de Registro.
 */
function Register() {
  const enabled = useRegistration();
  if (!enabled)
    return (
      <main className="mx-auto max-w-lg p-6 space-y-5">
        <h1 className="font-bold text-2xl">Visite o SmartCook</h1>
        <p>
          O cadastro não está disponível. Explore as receitas sem informar seus
          dados.
        </p>
        <Link to="/meals" className="block underline font-bold">
          Explorar sem conta
        </Link>
        <Link to="/" className="underline">
          Fazer Login
        </Link>
      </main>
    );
  return <RegistrationForm />;
}
function RegistrationForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    titleRef.current?.focus();
  }, []);
  useEffect(() => cancelLogin, []);

  const isEmailValid = validEmail(email, true);
  const isPasswordValid = password.length >= 12 && password.length <= 128;
  const doPasswordsMatch = password === confirmPassword && password !== '';
  const isButtonDisabled =
    !(isEmailValid && isPasswordValid && doPasswordsMatch) || isLoading;

  /**
   * Manipula a submissão do formulário de registro.
   * @param {React.FormEvent} event - Evento de submissão do formulário.
   */
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isButtonDisabled) return;
    setError('');
    setIsLoading(true);

    try {
      await registerRequest(email, password);
      setPassword('');
      setConfirmPassword('');
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao conectar com o servidor.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (sent)
    return (
      <main className="mx-auto max-w-lg space-y-5 p-6 text-charcoal">
        <h1 className="text-2xl font-bold">Entre no SmartCook</h1>
        <p role="status">
          Se o endereço estiver disponível, sua conta foi criada. Se já era
          cadastrado, use a senha anterior.
        </p>
        <Link
          className="block rounded-xl bg-green-800 p-4 text-center font-bold text-white"
          to="/"
        >
          Entrar
        </Link>
        <Link className="underline" to="/meals">
          Explorar sem conta
        </Link>
      </main>
    );
  return (
    <div
      role="main"
      className="min-h-screen flex items-center justify-center bg-cream text-charcoal font-sans p-4"
    >
      <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-xl w-full max-w-md border border-sand">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-primary/20 p-4 rounded-full mb-4">
            <span className="text-4xl">
              <Icon name="user" />
            </span>
          </div>
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="text-3xl font-extrabold text-charcoal tracking-tight text-center"
          >
            Criar <span className="text-primary">Conta</span>
          </h1>
          <p className="text-gray-700 text-sm mt-2 font-medium text-center">
            Use seu próprio endereço. Não verificamos se o e-mail é seu, por
            isso outra pessoa pode já tê-lo usado. Guarde sua senha em local
            seguro. Não há recuperação por e-mail. Sem a senha, você pode perder
            o acesso e não conseguir excluir a conta pelo perfil.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isLoading && <WaitNotice />}
          <div aria-live="polite" className="text-sm text-red-800 empty:hidden">
            {email && !isEmailValid && <p>Informe um e-mail válido.</p>}
            {password && !isPasswordValid && (
              <p>Use de 12 a 128 caracteres na senha.</p>
            )}
            {confirmPassword && !doPasswordsMatch && (
              <p>As senhas não coincidem.</p>
            )}
          </div>
          {error && (
            <div
              role="alert"
              className="bg-red-50 border-l-4 border-red-800 p-3 rounded text-sm text-red-800 flex items-center gap-2"
            >
              <span>Aviso:</span> {error}
            </div>
          )}

          <div className="group">
            <label
              htmlFor="email"
              className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1"
            >
              E-mail
            </label>
            <input
              id="email"
              autoComplete="email"
              maxLength={191}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="chef@exemplo.com"
              className="w-full p-4 bg-gray-50 border border-[#78816e] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-shadow text-charcoal placeholder:text-[#555b64]"
            />
          </div>

          <div className="group">
            <label
              htmlFor="password"
              className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1"
            >
              Senha
            </label>
            <input
              id="password"
              autoComplete="new-password"
              maxLength={128}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 12 caracteres"
              className="w-full p-4 bg-gray-50 border border-[#78816e] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-shadow text-charcoal placeholder:text-[#555b64]"
            />
          </div>

          <div className="group">
            <label
              htmlFor="confirm"
              className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1"
            >
              Confirmar Senha
            </label>
            <input
              id="confirm"
              autoComplete="new-password"
              maxLength={128}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a senha"
              className="w-full p-4 bg-gray-50 border border-[#78816e] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-shadow text-charcoal placeholder:text-[#555b64]"
            />
          </div>

          <button
            type="submit"
            disabled={isButtonDisabled}
            className={`
              mt-4 w-full py-4 rounded-xl font-bold text-lg shadow-md transition-shadow border border-[#9b3927] disabled:border-gray-500
              ${
                isButtonDisabled
                  ? 'bg-gray-200 text-gray-700 cursor-not-allowed shadow-none'
                  : 'bg-primary text-white hover:bg-primary-dark hover:shadow-lg hover:-translate-y-1 active:translate-y-0'
              }
            `}
          >
            {isLoading ? 'Criando conta...' : 'Cadastrar'}
          </button>
          <p className="text-sm">
            Consulte o{' '}
            <Link className="underline" to="/privacy">
              aviso de privacidade
            </Link>{' '}
            antes de criar sua conta.
          </p>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Já tem uma conta?{' '}
            <button
              onClick={() => navigate('/')}
              className="text-secondary font-bold hover:underline"
            >
              Fazer Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
