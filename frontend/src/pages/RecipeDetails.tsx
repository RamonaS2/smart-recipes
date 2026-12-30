import { currentUser } from '../services/api';
import Icon from '../components/Icon';
import WaitNotice from '../components/WaitNotice';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchMealById } from '../services/mealsService';
import * as favoriteService from '../services/favoriteService';

import { getIngredients, type MealDetail } from '../utils/recipeUtils';

function RecipeDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const guest = !currentUser();

  const [meal, setMeal] = useState<MealDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const loadMealAndFavorites = async () => {
      if (!id) return;
      try {
        const [data, favorite] = await Promise.all([
          fetchMealById(id),
          guest ? false : favoriteService.isFavorite(id),
        ]);
        setMeal(data);
        setIsFavorite(favorite);
      } catch {
        setFailed(true);
      } finally {
        setIsLoading(false);
      }
    };
    loadMealAndFavorites();
  }, [id, guest]);

  /**
   * Alterna o estado de favorito chamando o Backend.
   */
  const toggleFavorite = async () => {
    if (!meal || !id) return;

    try {
      setSaving(true);
      if (isFavorite) {
        await favoriteService.removeFavorite(id);
        setIsFavorite(false);
      } else {
        const recipeData = {
          recipeId: meal.idMeal,
          type: 'meal',
          nationality: meal.strArea || 'Unknown',
          category: meal.strCategory || 'Unknown',
          name: meal.strMeal,
          image: meal.strMealThumb,
        };
        await favoriteService.addFavorite(recipeData);
        setIsFavorite(true);
      }
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const getEmbedUrl = (url: string) => {
    const id = /[?&]v=([\w-]{11})(?:&|$)/.exec(url)?.[1];
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
  };

  if (failed)
    return (
      <main className="p-8">
        <p role="alert">Não foi possível carregar ou salvar a receita.</p>
        <button onClick={() => location.reload()}>
          Tentar novamente
        </button> ·{' '}
        <button onClick={() => navigate('/meals')}>Ver catálogo</button>
      </main>
    );
  if (isLoading || !meal) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center flex-col text-primary font-bold">
        <WaitNotice />
        Carregando receita...
      </div>
    );
  }

  const ingredients = getIngredients(meal);

  return (
    <div className="min-h-screen bg-cream text-charcoal pb-10">
      {/* Imagem de Capa e Botões Flutuantes */}
      <div role="banner" className="relative min-h-80 w-full bg-charcoal">
        <img
          src={meal.strMealThumb}
          alt={meal.strMeal}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative min-h-80 bg-black/75 pt-20 pb-4 flex items-end">
          <div className="p-6 max-w-4xl mx-auto w-full flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 shadow-sm">
                {meal.strMeal}
              </h1>
              <div className="flex gap-3 text-sm font-bold text-white/90">
                <span className="bg-primary px-3 py-1 rounded-full">
                  {meal.strCategory}
                </span>
                <span className="bg-green-800 px-3 py-1 rounded-full">
                  {meal.strArea}
                </span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate('/meals')}
          className="absolute top-4 left-4 bg-charcoal backdrop-blur-md text-white p-3 rounded-full hover:bg-white hover:text-[#9b3927] transition-all"
        >
          <Icon name="back" /> Voltar
        </button>

        {!guest && (
          <button
            disabled={saving}
            aria-label="Favoritar receita"
            aria-pressed={isFavorite}
            onClick={toggleFavorite}
            className="absolute top-4 right-4 bg-white text-primary p-3 rounded-full shadow-lg hover:scale-110 transition-transform text-2xl"
            title="Favoritar receita"
          >
            <Icon name="heart" filled={isFavorite} />
          </button>
        )}
      </div>
      {saving && <WaitNotice />}
      <main className="max-w-4xl mx-auto p-6 grid md:grid-cols-3 gap-8 -mt-8 relative z-10">
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-sand">
            <h2 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
              <Icon name="list" /> Ingredientes
            </h2>
            <ul className="space-y-3">
              {ingredients.map((item, index) => (
                <li
                  key={index}
                  className="flex justify-between gap-3 items-center text-sm border-b border-gray-100 pb-2 last:border-0"
                >
                  <span className="font-medium text-gray-700">{item.name}</span>
                  <span className="text-gray-600 text-sm text-right">
                    {item.measure}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-sand">
            <h2 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
              <Icon name="dish" /> Modo de Preparo
            </h2>
            <p className="mb-4 font-medium text-charcoal">
              {meal.strDescription}
            </p>
            <p className="whitespace-pre-line text-gray-600 leading-relaxed">
              {meal.strInstructions}
            </p>
          </div>

          {meal.strYoutube && (
            <div className="bg-white p-4 rounded-2xl shadow-lg border border-sand">
              <h2 className="text-lg font-bold text-charcoal mb-4 ml-2">
                Vídeo Tutorial
              </h2>
              <div className="aspect-video rounded-xl overflow-hidden bg-black">
                <iframe
                  loading="lazy"
                  width="100%"
                  height="100%"
                  src={getEmbedUrl(meal.strYoutube)}
                  title="YouTube video"
                  frameBorder="0"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}

          <button
            onClick={() => navigate(guest ? '/' : `/meals/${id}/in-progress`)}
            className="w-full bg-green-800 text-white font-bold py-4 rounded-xl shadow-md hover:bg-green-900 transition-all transform hover:-translate-y-1"
          >
            {guest ? 'Entrar para acompanhar o preparo' : 'Iniciar Receita'}
          </button>
        </div>
      </main>
    </div>
  );
}

export default RecipeDetails;
