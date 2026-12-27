import Icon from '../components/Icon';
import WaitNotice from '../components/WaitNotice';
import { useCollection } from '../components/useCollection';
import Pagination from '../components/Pagination';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import * as doneService from '../services/doneService';

function DoneRecipes() {
  const navigate = useNavigate();
  const { page, go, result, failed, busy } = useCollection(
    doneService.getDoneRecipes,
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
  const doneRecipes = result.items;
  return (
    <div className="min-h-screen bg-cream text-charcoal with-nav font-sans">
      <header className="bg-white p-6 shadow-sm border-b border-sand sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-secondary">
              Receitas <span className="text-primary">Concluídas</span>
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 mt-4">
        {doneRecipes.length === 0 ? (
          <div className="text-center py-20 flex flex-col items-center">
            <span className="text-6xl mb-4 text-secondary">
              <Icon name="dish" />
            </span>
            <p className="text-gray-500 font-medium">
              Ainda não finalizou nenhuma receita.
            </p>
            <button
              onClick={() => navigate('/meals')}
              className="mt-6 text-primary font-bold underline hover:text-[#702b20]"
            >
              Ir para o Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {doneRecipes.map((recipe) => (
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

                <div className="min-w-0 flex-1 p-4 flex flex-col items-start justify-center ">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-xs font-bold text-gray-400">
                      {recipe.legacy
                        ? 'Acervo anterior'
                        : `${recipe.nationality} • ${recipe.category}`}
                    </p>
                  </div>

                  <button
                    disabled={recipe.legacy}
                    className="font-bold text-lg text-charcoal disabled:cursor-default cursor-pointer hover:text-[#9b3927] transition-colors text-left enabled:after:absolute enabled:after:inset-0"
                    onClick={() =>
                      !recipe.legacy && navigate(`/meals/${recipe.recipeId}`)
                    }
                  >
                    {recipe.name}
                  </button>

                  <p className="text-xs text-gray-500 mt-2">
                    Feita em:{' '}
                    <span className="font-medium text-secondary">
                      {new Date(recipe.doneDate).toLocaleDateString('pt-BR')}
                    </span>
                  </p>

                  {recipe.tags &&
                    recipe.tags !== recipe.category &&
                    recipe.tags.length > 0 && (
                      <div className="flex gap-2 mt-3 flex-wrap">
                        {recipe.tags
                          .split(',')
                          .slice(0, 2)
                          .map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] bg-sand/50 text-gray-600 px-2 py-1 rounded-full font-bold"
                            >
                              {tag}
                            </span>
                          ))}
                      </div>
                    )}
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

export default DoneRecipes;
