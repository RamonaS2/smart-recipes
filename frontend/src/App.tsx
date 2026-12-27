import { useEffect } from 'react';
import { currentUser, watchSession } from './services/api';
import { Navigate, useLocation, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Meals from './pages/Meals';
import RecipeDetails from './pages/RecipeDetails';
import InProgress from './pages/InProgress';
import DoneRecipes from './pages/DoneRecipes';
import Profile from './pages/Profile';
import FavoriteRecipes from './pages/FavoriteRecipes';

function App() {
  const { pathname } = useLocation();
  useEffect(watchSession, [pathname]);
  if (!currentUser() && !['/', '/register'].includes(pathname))
    return <Navigate to="/" replace />;
  if (currentUser() && ['/', '/register'].includes(pathname))
    return <Navigate to="/meals" replace />;

  return (
    <Routes key={pathname}>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/meals" element={<Meals />} />

      {/* Rota Dinâmica (:id pega qualquer código que vier na URL) */}
      <Route path="/meals/:id" element={<RecipeDetails />} />

      {/* Nova Rota de Progresso */}
      <Route path="/meals/:id/in-progress" element={<InProgress />} />

      {/* Rota para as receitas finalizadas */}
      <Route path="/done-recipes" element={<DoneRecipes />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/favorite-recipes" element={<FavoriteRecipes />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
