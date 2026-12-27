import Icon from '../components/Icon';
import WaitNotice from '../components/WaitNotice';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchMealById } from '../services/mealsService';
import { getIngredients, type MealDetail } from '../utils/recipeUtils';
import * as doneService from '../services/doneService';

// A mesma receita pode pedir duas porções do mesmo ingrediente.
function ingredientKeys(meal: MealDetail) {
  return getIngredients(meal).map(({ name }, i) => `${i}:${name}`);
}

function InProgress() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [meal, setMeal] = useState<MealDetail | null>(null);
  const [checkedIngredients, setCheckedIngredients] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  // 1. Carrega a Receita e o Progresso Salvo (do sessionStorage)
  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      try {
        const data = await fetchMealById(id);
        setMeal(data);

        // O progresso ainda guardamos no sessionStorage porque é algo temporário
        const savedProgress = JSON.parse(
          sessionStorage.getItem('progress') || '{}',
        );
        const saved = savedProgress[id];
        setCheckedIngredients(
          data && Array.isArray(saved)
            ? ingredientKeys(data).filter((key) => saved.includes(key))
            : [],
        );
      } catch {
        setFailed(true);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  // 2. Atualiza o Checkbox e Salva o Progresso Localmente
  const toggleIngredient = (key: string) => {
    if (!id) return;

    setCheckedIngredients((prev) => {
      const isChecked = prev.includes(key);
      let newChecked;

      if (isChecked) {
        newChecked = prev.filter((item) => item !== key);
      } else {
        newChecked = [...prev, key];
      }

      // Mantém as marcações ao recarregar a mesma aba.
      const currentStorage = JSON.parse(
        sessionStorage.getItem('progress') || '{}',
      );
      sessionStorage.setItem(
        'progress',
        JSON.stringify({
          ...currentStorage,
          [id]: newChecked,
        }),
      );

      return newChecked;
    });
  };

  /**
   * Preserva o checklist até o servidor confirmar a conclusão.
   */
  const handleFinishRecipe = async () => {
    if (!meal || !id) {
      alert('Erro de autenticação ou receita não encontrada.');
      return;
    }

    // Formata o objeto para enviar para o backend
    const doneRecipe = {
      recipeId: meal.idMeal,
      type: 'meal',
      nationality: meal.strArea || 'Unknown',
      category: meal.strCategory || 'Unknown',
      name: meal.strMeal,
      image: meal.strMealThumb,
      tags: meal.strTags ? meal.strTags.split(',') : [],
    };

    try {
      // 1. Envia para o MySQL via Backend
      setSaving(true);
      await doneService.addDoneRecipe(doneRecipe);

      // 2. Limpa o progresso local desta receita para que, se a pessoa quiser fazer de novo, comece do zero
      const currentStorage = JSON.parse(
        sessionStorage.getItem('progress') || '{}',
      );
      delete currentStorage[id];
      sessionStorage.setItem('progress', JSON.stringify(currentStorage));

      // 3. Navega para a página de receitas concluídas
      navigate('/done-recipes');
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  // Ecrã de Carregamento
  if (failed)
    return (
      <main className="p-8">
        <p role="alert">
          Não foi possível confirmar a operação. Confira o histórico antes de
          repetir uma conclusão.
        </p>
        <button onClick={() => location.reload()}>Tentar novamente</button> ·{' '}
        <button onClick={() => navigate('/meals')}>Ver catálogo</button>
      </main>
    );
  if (isLoading || !meal) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center flex-col text-primary font-bold">
        <WaitNotice />
        Carregando ingredientes...
      </div>
    );
  }

  // Cálculos da Barra de Progresso
  const ingredients = getIngredients(meal);
  const keys = ingredientKeys(meal);
  const totalIngredients = ingredients.length;
  const progressPercentage = !totalIngredients
    ? 0
    : Math.round((checkedIngredients.length / totalIngredients) * 100);
  const isFinished = progressPercentage === 100;

  return (
    <div className="min-h-screen bg-cream text-charcoal pb-20 font-sans">
      {/* Cabeçalho da Receita */}
      <div role="banner" className="relative min-h-48 w-full bg-charcoal">
        <img
          src={meal.strMealThumb}
          alt={meal.strMeal}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="relative min-h-48 pt-16 pb-10 bg-black/75 flex items-center justify-center">
          <h1 className="text-3xl font-bold text-white text-center px-4 drop-shadow-md">
            {meal.strMeal}
          </h1>
        </div>
        <button
          onClick={() => navigate('/meals')}
          className="absolute top-4 left-4 bg-charcoal backdrop-blur text-white p-2 rounded-full hover:bg-white hover:text-[#9b3927] transition-all"
        >
          <Icon name="back" /> Voltar
        </button>
      </div>

      <main className="max-w-3xl mx-auto p-6 -mt-6 relative z-10">
        {/* Cartão de Progresso */}
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-sand mb-6">
          <div className="flex justify-between items-end mb-2">
            <h2 className="text-xl font-bold text-primary">Progresso</h2>
            <span className="text-2xl font-bold text-secondary">
              {progressPercentage}%
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-green-800 h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>

          {isFinished && (
            <p className="text-center text-secondary font-bold mt-3 ">
              <Icon name="check" /> Tudo pronto! Pode finalizar a receita.
            </p>
          )}
        </div>

        {/* Lista de Ingredientes (Checkboxes) */}
        <div className="bg-white p-6 rounded-3xl shadow-lg border border-sand space-y-4">
          <h3 className="font-bold text-lg text-charcoal mb-4">Ingredientes</h3>

          {ingredients.map((item, index) => {
            const isChecked = checkedIngredients.includes(keys[index]);
            return (
              <label
                key={index}
                className={`
                  flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all
                  ${
                    isChecked
                      ? 'bg-green-50 border-secondary/30'
                      : 'bg-white border-gray-100 hover:border-primary/50'
                  }
                `}
              >
                <input
                  type="checkbox"
                  disabled={saving}
                  checked={isChecked}
                  onChange={() => toggleIngredient(keys[index])}
                  className="shrink-0 w-6 h-6 accent-green-800 text-secondary focus:ring-secondary rounded-md border-gray-300"
                />
                <div
                  className={`flex flex-col ${isChecked ? 'line-through decoration-secondary' : ''}`}
                >
                  <span className="font-bold text-charcoal">{item.name}</span>
                  <span className="text-sm text-gray-500">{item.measure}</span>
                </div>
              </label>
            );
          })}
        </div>

        {saving && <WaitNotice />}
        <button
          disabled={!isFinished || saving}
          onClick={handleFinishRecipe}
          className={`
            w-full mt-8 py-4 rounded-xl font-bold text-lg shadow-md transition-all
            ${
              isFinished
                ? 'bg-primary text-white hover:bg-primary-dark hover:scale-105 cursor-pointer'
                : 'bg-gray-200 text-gray-700 cursor-not-allowed'
            }
          `}
        >
          {isFinished
            ? 'Finalizar Receita'
            : 'Marque todos os itens para finalizar'}
        </button>
      </main>
    </div>
  );
}

export default InProgress;
