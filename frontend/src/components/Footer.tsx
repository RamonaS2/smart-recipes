import { useNavigate, useLocation } from 'react-router-dom';
import Icon from './Icon';
const links = [
  ['/meals', 'dish', 'Comidas'],
  ['/favorite-recipes', 'heart', 'Favoritos'],
  ['/profile', 'user', 'Perfil'],
] as const;
export default function Footer() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <footer className="bottom-nav fixed bottom-0 inset-x-0 bg-white border-t border-sand z-50">
      <nav
        aria-label="Principal"
        className="max-w-5xl mx-auto grid grid-cols-3 px-2 py-1"
      >
        {links.map(([route, name, label]) => (
          <button
            key={route}
            aria-current={pathname === route ? 'page' : undefined}
            onClick={() => navigate(route)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl font-bold text-xs ${pathname === route ? 'text-primary bg-cream' : 'text-gray-600 hover:bg-cream'}`}
          >
            <span className="text-2xl">
              <Icon name={name} />
            </span>
            {label}
          </button>
        ))}
      </nav>
    </footer>
  );
}
