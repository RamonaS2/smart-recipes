import { useRegistration } from '../services/useRegistration';
import Icon from '../components/Icon';
import WaitNotice from '../components/WaitNotice';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { validEmail, cancelLogin, loginRequest } from '../services/authService';

function Login() {
  const enabled = useRegistration();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  useEffect(() => cancelLogin, []);

  const isEmailValid = validEmail(email, false);
  const isPasswordValid = password.length >= 12 && password.length <= 128;
  const isButtonDisabled = !(isEmailValid && isPasswordValid) || isLoading;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isButtonDisabled) return;
    setError('');
    setIsLoading(true);

    try {
      await loginRequest(email, password);
      navigate('/meals');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao conectar com o servidor.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Fundo CREME ocupando toda a tela
    <div
      role="main"
      className="min-h-screen flex items-center justify-center bg-cream text-charcoal font-sans"
    >
      {/* Card Principal */}
      <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md border border-sand">
        {/* Cabeçalho com Ícone e Título */}
        <div className="flex flex-col items-center mb-8">
          {/* Ícone de Chapéu de Chef (SVG) na cor Sálvia */}
          <div className="bg-green-50 p-4 rounded-full mb-4">
            <span className="text-4xl text-secondary">
              <Icon name="chef" />
            </span>
          </div>

          <h1 className="text-4xl font-extrabold text-charcoal tracking-tight">
            Smart<span className="text-primary">Cook</span>
          </h1>
          <p className="text-gray-700 text-sm mt-2 font-medium text-center">
            Descubra receitas brasileiras, ingredientes e modos de preparo.
          </p>
        </div>

        <Link
          to="/meals"
          className="block mb-2 text-center rounded-xl bg-green-800 text-white font-bold p-4 hover:bg-green-900"
        >
          Explorar sem conta
        </Link>
        <p className="text-sm text-center text-gray-700 mb-6">
          Entre para salvar favoritos e acompanhar o preparo.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Mensagem de Erro */}
          {isLoading && <WaitNotice />}
          <div aria-live="polite" className="text-sm text-red-800 empty:hidden">
            {email && !isEmailValid && <p>Informe um e-mail válido.</p>}
            {password && !isPasswordValid && (
              <p>Use de 12 a 128 caracteres na senha.</p>
            )}
          </div>
          {error && (
            <div
              role="alert"
              className="bg-red-50 border-l-4 border-red-800 p-4 rounded text-sm text-red-800 flex items-center gap-2"
            >
              <span>Aviso:</span> {error}
            </div>
          )}

          {/* Input Email */}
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

          {/* Input Senha */}
          <div className="group">
            <label
              htmlFor="password"
              className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1"
            >
              Senha
            </label>
            <input
              id="password"
              autoComplete="current-password"
              maxLength={128}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sua senha"
              className="w-full p-4 bg-gray-50 border border-[#78816e] rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:bg-white transition-shadow text-charcoal placeholder:text-[#555b64]"
            />
          </div>

          {/* Botão de Ação (Salmão) */}
          <button
            type="submit"
            disabled={isButtonDisabled}
            className={`
              mt-6 w-full py-4 rounded-xl font-bold text-lg shadow-md transition-shadow border border-[#9b3927] disabled:border-gray-500
              ${
                isButtonDisabled
                  ? 'bg-gray-200 text-gray-700 cursor-not-allowed shadow-none'
                  : 'bg-primary text-white hover:bg-primary-dark hover:shadow-lg hover:-translate-y-1 active:translate-y-0'
              }
            `}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full"></span>
                Entrando...
              </span>
            ) : (
              'Entrar'
            )}
          </button>
        </form>

        <div className="mt-6 text-center space-y-3 text-sm text-gray-700">
          {enabled && (
            <Link to="/register" className="block font-bold underline">
              Criar conta
            </Link>
          )}
          <Link className="underline font-bold" to="/privacy">
            Privacidade e dados
          </Link>
        </div>
      </div>
    </div>
  );
}
export default Login;
