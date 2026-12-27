export default function Pagination({
  page,
  hasMore,
  go,
  busy,
}: {
  page: number;
  hasMore: boolean;
  go: (page: number) => void;
  busy: boolean;
}) {
  if (page === 1 && !hasMore) return null;
  return (
    <nav
      aria-label="Páginas de receitas"
      className="flex flex-wrap justify-center items-center gap-3 py-6 md:py-8 text-sm font-bold"
    >
      <button
        className="px-3 py-3 rounded-xl border border-[#9b3927] bg-white text-primary hover:bg-cream disabled:border-gray-500 disabled:bg-gray-100 disabled:text-gray-600"
        disabled={busy || page === 1}
        onClick={() => go(page - 1)}
      >
        Anterior
      </button>
      <span role="status">Página {page}</span>
      <button
        className="px-3 py-3 rounded-xl border border-[#9b3927] bg-white text-primary hover:bg-cream disabled:border-gray-500 disabled:bg-gray-100 disabled:text-gray-600"
        disabled={busy || !hasMore}
        onClick={() => go(page + 1)}
      >
        Próxima
      </button>
    </nav>
  );
}
