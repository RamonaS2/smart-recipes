import Icon from '../components/Icon';
import WaitNotice from '../components/WaitNotice';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchMealById } from '../services/mealsService';
import { getIngredients, type MealDetail } from '../utils/recipeUtils';
import * as doneService from '../services/doneService';

import { request } from '../services/api';
type Progress = { checked: number[]; revision: string | null };
function InProgress() {
  const { id } = useParams<{ id: string }>();
  return id && /^\d{1,12}$/.test(id) ? (
    <Checklist key={id} id={id} />
  ) : (
    <main>Receita inválida.</main>
  );
}
function Checklist({ id }: { id: string }) {
  const navigate = useNavigate();
  const [meal, setMeal] = useState<MealDetail | null>(null);
  const [state, setState] = useState<Progress>({ checked: [], revision: null });
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState('');
  const [session] = useState(() => sessionStorage.getItem('access'));
  const path = `/progress/${id}`;
  useEffect(() => {
    let live = true;
    Promise.all([fetchMealById(id), request<Progress>(path)])
      .then(([data, saved]) => {
        if (!live) return;
        if (
          !data ||
          !Array.isArray(saved.checked) ||
          sessionStorage.getItem('access') !== session
        )
          throw Error();
        setState(saved);
        setMeal(data);
      })
      .catch(() => {
        if (live)
          setFailed(
            'Não foi possível recuperar o preparo. Confira a conexão e recarregue.',
          );
      });
    return () => {
      live = false;
    };
  }, [id, path, session]);
  useEffect(() => {
    if (!saving) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saving]);
  const toggleIngredient = async (index: number) => {
    if (saving) return;
    setSaving(true);
    const checked = state.checked.includes(index)
      ? state.checked.filter((x) => x !== index)
      : [...state.checked, index];
    try {
      if (!session || sessionStorage.getItem('access') !== session)
        throw Error();
      const next = await request<Progress>(path, 'POST', {
        checked,
        revision: state.revision,
      });
      if (
        !next.revision ||
        next.revision === state.revision ||
        JSON.stringify(next.checked) !== JSON.stringify(checked)
      )
        throw Error();
      setState(next);
    } catch (error) {
      setFailed(
        error instanceof Error && error.message.includes('preparo mudou')
          ? 'Este preparo mudou em outra sessão. Recarregue e confira as marcações antes de tentar novamente.'
          : 'Não foi possível confirmar a marcação. Confira a conexão e recarregue para verificar o que ficou salvo.',
      );
    } finally {
      setSaving(false);
    }
  };
  const handleFinishRecipe = async () => {
    if (!meal || !state.revision || saving) return;
    if (!session || sessionStorage.getItem('access') !== session) {
      setFailed('Sessão alterada. Recarregue a página.');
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
      await doneService.addDoneRecipe(doneRecipe, state.revision);
      navigate('/done-recipes');
    } catch (error) {
      setFailed(
        error instanceof Error && error.message.includes('preparo mudou')
          ? 'Este preparo mudou em outra sessão. Verifique o histórico e recarregue.'
          : 'Não foi possível confirmar a operação. Confira o histórico antes de repetir uma conclusão.',
      );
      setSaving(false);
    }
  };

  // Ecrã de Carregamento
  if (failed)
    return (
      <main className="p-8">
        <p role="alert">{failed}</p>
        <button onClick={() => location.reload()}>
          Tentar novamente
        </button> ·{' '}
        <button onClick={() => navigate('/meals')}>Ver catálogo</button>
      </main>
    );
  if (!meal) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center flex-col text-primary font-bold">
        <WaitNotice />
        Carregando ingredientes...
      </div>
    );
  }

  // Cálculos da Barra de Progresso
  const ingredients = getIngredients(meal);
  const checkedIngredients = state.checked;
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
          disabled={saving}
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

          <p role="status" className="mt-2 text-sm text-green-900">
            {saving
              ? 'Salvando…'
              : state.revision
                ? 'Salvo na conta'
                : 'Marque os ingredientes para salvar na conta.'}
          </p>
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
            const isChecked = checkedIngredients.includes(index);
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
                  onChange={() => toggleIngredient(index)}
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
