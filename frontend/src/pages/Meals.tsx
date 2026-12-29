import Icon from '../components/Icon';
import WaitNotice from '../components/WaitNotice';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  fetchMeals,
  fetchCategories,
  fetchByCategory,
} from '../services/mealsService';
import Pagination from '../components/Pagination';
import { Link } from 'react-router-dom';
import { currentUser } from '../services/api';
import Footer from '../components/Footer';

/**
 * Interface que define a estrutura de uma refeição vinda da API.
 */
interface Meal {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory: string;
  strArea: string;
}

/**
 * Interface para as categorias (ex: Sopas, Pratos).
 */
interface Category {
  strCategory: string;
}

/**
 * Componente Principal da Tela de Refeições.
 * Exibe a lista de receitas, barra de busca e filtros por categoria.
 */
function Meals() {
  const navigate = useNavigate();

  // Estados para armazenar dados da API
  const [meals, setMeals] = useState<Meal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Estados de controle de interface
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [failure, setFailure] = useState('');
  const [filter, setFilter] = useState({ search: '', category: '', page: 1 });
  const [hasMore, setHasMore] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([
      filter.category
        ? fetchByCategory(filter.category, filter.page)
        : fetchMeals(filter.search, filter.page),
      fetchCategories(),
    ])
      .then(([data, cats]) => {
        if (active) {
          setMeals(data.items);
          setHasMore(data.hasMore);
          setCategories(cats);
        }
      })
      .catch(() => {
        if (active) setFailure('Catálogo indisponível. Tente novamente.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter]);
  function refresh(category = '', search = '', page = 1) {
    setFailure('');
    setIsLoading(true);
    setSelectedCategory(category);
    setFilter({ category, search, page });
  }
  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    refresh('', searchTerm);
  }
  function handleCategoryClick(category: string) {
    setSearchTerm('');
    refresh(selectedCategory === category ? '' : category);
  }
  const handleMealClick = (id: string) => {
    navigate(`/meals/${id}`);
  };

  return (
    <div className="min-h-screen bg-cream text-charcoal with-nav font-sans">
      {/* Header Fixo com Busca */}
      <header className="bg-white p-6 shadow-sm border-b border-sand sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-secondary">
              Smart<span className="text-primary">Cook</span>
            </span>
          </div>

          <form onSubmit={handleSearch} className="w-full md:w-1/2 relative">
            <input
              type="search"
              aria-label="Buscar receitas"
              maxLength={80}
              placeholder="O que vamos cozinhar hoje?"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 pr-14 bg-gray-50 placeholder:text-gray-600 border border-[#78816e] rounded-full focus:outline-none focus:ring-2 focus:ring-primary transition-all text-sm"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white p-2 rounded-full hover:bg-primary-dark transition-colors"
            >
              <Icon name="search" />
            </button>
          </form>
        </div>
      </header>

      {/* Lista de Categorias */}
      <div className="max-w-5xl mx-auto p-6">
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat.strCategory}
              aria-pressed={selectedCategory === cat.strCategory}
              onClick={() => handleCategoryClick(cat.strCategory)}
              className={`
                px-2 sm:px-6 py-2 rounded-full text-sm font-bold transition-all border
                ${
                  selectedCategory === cat.strCategory
                    ? 'bg-primary text-white border-[#9b3927] shadow-md'
                    : 'bg-white text-gray-500 border-[#78816e] hover:bg-gray-50 hover:border-primary'
                }
              `}
            >
              {cat.strCategory}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de Resultados */}
      <main aria-live="polite" className="max-w-5xl mx-auto px-6">
        {failure ? (
          <div role="alert">
            {failure}{' '}
            <button
              onClick={() =>
                refresh(filter.category, filter.search, filter.page)
              }
            >
              Repetir busca
            </button>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-primary">
            <span className="text-4xl mb-4">
              <Icon name="dish" />
            </span>
            <p className="font-bold">Preparando a cozinha...</p>
            <WaitNotice />
          </div>
        ) : (
          <>
            <h1 className="text-xl font-bold mb-6 text-charcoal flex items-center gap-2">
              {selectedCategory ? `Categoria: ${selectedCategory}` : 'Receitas'}
              <span className="text-xs font-normal text-gray-600 bg-white px-2 py-1 rounded-full border border-sand">
                {hasMore || filter.page > 1
                  ? `${meals.length} nesta página`
                  : meals.length === 1
                    ? '1 resultado'
                    : `${meals.length} resultados`}
              </span>
            </h1>

            {meals.length === 0 ? (
              <div className="text-center text-gray-600 py-10">
                Nenhuma receita encontrada. Tente outro termo!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {meals.map((meal) => (
                  <div
                    key={meal.idMeal}
                    className="bg-white flex flex-col rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-sand group relative"
                  >
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={meal.strMealThumb}
                        alt={meal.strMeal}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-xs font-bold text-secondary shadow-sm">
                        {meal.strCategory || selectedCategory || 'Geral'}
                      </div>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <h2 className="font-bold text-xl text-charcoal mb-2 line-clamp-2 group-hover:text-[#9b3927] bg-white">
                        {meal.strMeal}
                      </h2>
                      <p className="text-sm text-gray-600 flex items-center gap-1 mb-4">
                        <Icon name="pin" /> {meal.strArea || 'Internacional'}
                      </p>

                      <button
                        aria-label={`Ver Receita Completa: ${meal.strMeal}`}
                        onClick={() => handleMealClick(meal.idMeal)}
                        className="mt-auto w-full py-3 rounded-xl bg-gray-50 text-charcoal font-bold text-sm group-hover:bg-cream after:absolute after:inset-0 transition-all"
                      >
                        Ver Receita Completa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <Pagination
              page={filter.page}
              hasMore={hasMore}
              busy={isLoading}
              go={(page) => {
                refresh(filter.category, filter.search, page);
                window.scrollTo(0, 0);
              }}
            />
          </>
        )}
      </main>
      {currentUser() ? (
        <Footer />
      ) : (
        <footer className="bottom-nav fixed bottom-0 inset-x-0 bg-white border-t border-sand z-50">
          <nav
            aria-label="Visitante"
            className="flex items-center justify-center gap-4 py-2 text-sm font-bold"
          >
            <Link to="/privacy" className="p-3 underline">
              Privacidade
            </Link>
            <Link
              to="/"
              className="bg-green-800 text-white rounded-xl px-6 py-3"
            >
              Entrar
            </Link>
          </nav>
        </footer>
      )}
    </div>
  );
}

export default Meals;
