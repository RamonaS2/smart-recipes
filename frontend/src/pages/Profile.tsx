import DeleteAccount from '../components/DeleteAccount';
import Icon from '../components/Icon';
import { currentUser, logout } from '../services/api';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';

// Rótulo de apresentação, nunca usado como identidade de autorização.
function displayName(email: string) {
  const alias = email.split('@')[0].split('+')[0];
  if (
    !alias ||
    /^[a-f0-9-]{24,}$/i.test(alias) ||
    alias.length > 40 ||
    !/^[\p{L}._-]+$/u.test(alias)
  )
    return 'Minha conta';
  const words = alias.split(/[._-]+/).filter(Boolean);
  return (
    words
      .map((word) => word[0].toLocaleUpperCase('pt-BR') + word.slice(1))
      .join(' ') || 'Minha conta'
  );
}
function Profile() {
  const userEmail = currentUser();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-cream text-charcoal with-nav font-sans">
      {/* Header Fixo */}
      <header className="bg-white p-6 shadow-sm border-b border-sand sticky top-0 z-20">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-secondary">
            Meu <span className="text-primary">Perfil</span>
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto p-6 mt-6 flex flex-col items-center">
        {/* Avatar e Email */}
        <div className="bg-white w-full rounded-3xl p-8 shadow-md border border-sand flex flex-col items-center mb-8">
          <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center text-4xl mb-4 text-primary">
            <Icon name="user" />
          </div>
          <h2 className="text-lg font-bold text-charcoal break-words w-full text-center">
            {displayName(userEmail)}
          </h2>
          <p className="text-sm text-gray-400 mt-1">Conta SmartCook</p>
        </div>

        {/* Menu de Ações */}
        <div className="w-full space-y-4">
          <button
            onClick={() => navigate('/done-recipes')}
            className="w-full bg-white p-4 rounded-xl border border-sand shadow-sm flex items-center justify-between hover:border-primary hover:shadow-md transition-all group"
          >
            <span className="font-bold text-gray-700 flex items-center gap-3">
              <span className="text-xl">
                <Icon name="check" />
              </span>{' '}
              Receitas Concluídas
            </span>
            <span className="text-secondary text-xl">
              <Icon name="next" />
            </span>
          </button>

          <button
            onClick={() => navigate('/favorite-recipes')}
            className="w-full bg-white p-4 rounded-xl border border-sand shadow-sm flex items-center justify-between hover:border-primary hover:shadow-md transition-all group"
          >
            <span className="font-bold text-gray-700 flex items-center gap-3">
              <span className="text-xl">
                <Icon name="heart" />
              </span>{' '}
              Receitas Favoritas
            </span>
            <span className="text-secondary text-xl">
              <Icon name="next" />
            </span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full bg-red-50 p-4 rounded-xl border border-red-100 shadow-sm flex items-center justify-between hover:bg-red-100 transition-all text-red-500 mt-8"
          >
            <span className="font-bold flex items-center gap-3">
              <span className="text-xl">
                <Icon name="exit" />
              </span>{' '}
              Sair da Conta
            </span>
          </button>
        </div>
        <DeleteAccount />
      </main>

      {/* Inserção do Footer */}
      <Footer />
    </div>
  );
}

export default Profile;
