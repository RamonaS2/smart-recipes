import Icon from '../components/Icon';
import WaitNotice from '../components/WaitNotice';
import { useCollection } from '../components/useCollection';
import Pagination from '../components/Pagination';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import * as favoriteService from '../services/favoriteService';

function FavoriteRecipes() {
  const navigate = useNavigate();
  const { page, go, result, failed, busy, remove } = useCollection(
    favoriteService.getFavorites,
  );
  if (failed)
    return (
      <main className="p-8">
        <p role="alert">Não foi possível carregar ou salvar a receita.</p>
        <button onClick={() => go(page)}>Tentar novamente</button> ·{' '}
        <button onClick={() => navigate('/meals')}>Ver catálogo</button>
      </main>
    );
  if (!result)
    return (
      <main className="p-8">
        Carregando receitas…
        <WaitNotice />
      </main>
    );
  const favorites = result.items;
  return (
    <div className="min-h-screen bg-cream text-charcoal with-nav font-sans">
      <header className="bg-white p-6 shadow-sm border-b border-sand sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-secondary">
            Receitas <span className="text-primary">Favoritas</span>
          </h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 mt-4">
        {favorites.length === 0 ? (
          <div className="text-center py-20 flex flex-col items-center">
            <span className="text-6xl mb-4 text-secondary">
              <Icon name="heart" />
            </span>
            <p className="text-gray-500 font-medium">
              Ainda não tem receitas favoritas.
            </p>
            <button
              onClick={() => navigate('/meals')}
              className="mt-6 text-primary font-bold underline hover:text-[#702b20]"
            >
              Explorar Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {favorites.map((recipe) => (
              <div
                key={recipe.id}
                className="bg-white rounded-2xl focus-within:ring-2 focus-within:ring-[#244e92] shadow-sm border border-sand flex overflow-hidden hover:shadow-md transition-shadow relative"
              >
                <div className="relative w-1/3 md:w-36 shrink-0 min-h-32">
                  <img
                    src={recipe.image}
                    alt={recipe.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 p-4 flex flex-col items-start justify-center pr-14">
                  <p className="text-xs font-bold text-gray-400 mb-1">
                    {recipe.legacy
                      ? 'Acervo anterior'
                      : `${recipe.nationality} • ${recipe.category}`}
                  </p>

                  <button
                    disabled={recipe.legacy}
                    className="font-bold text-lg text-charcoal disabled:cursor-default cursor-pointer hover:text-[#9b3927] transition-colors text-left enabled:after:absolute enabled:after:inset-0"
                    onClick={() =>
                      !recipe.legacy && navigate(`/meals/${recipe.recipeId}`)
                    }
                  >
                    {recipe.name}
                  </button>

                  <button
                    disabled={busy}
                    onClick={() =>
                      remove(() =>
                        favoriteService.removeFavorite(recipe.recipeId),
                      )
                    }
                    className="absolute top-3 right-3 text-xl text-primary hover:scale-110 transition-transform bg-cream p-2 rounded-full shadow-sm"
                    aria-label={`Remover dos favoritos: ${recipe.name}`}
                    title="Remover dos favoritos"
                  >
                    <Icon name="heart" filled />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <Pagination page={page} go={go} busy={busy} hasMore={result.hasMore} />
      </main>
      <Footer />
    </div>
  );
}

export default FavoriteRecipes;
