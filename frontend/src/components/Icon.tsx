// Ícones locais decorativos. O texto ou aria-label nomeia o controle.
const paths = {
  heart: 'M12 21 3.8 13C-2 6 7 0 12 7 17 0 26 6 20.2 13Z',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2c0-7 16-7 16 0v2Z',
  check: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
  dish: 'M2 18h20M4 15a8 8 0 0 1 16 0ZM12 7V4m-2 0h4',
  next: 'M9 5l7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  exit: 'M10 4H4v16h6m0-8h11m-5-5 5 5-5 5',
  pin: 'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  list: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  chef: 'M6 14a4.5 4.5 0 0 1 1-9 5.5 5.5 0 0 1 10 0 4.5 4.5 0 0 1 1 9v7H6ZM6 17h12m-8 0v-5m4 5v-5',
};
export default function Icon({
  name,
  filled = false,
}: {
  name: keyof typeof paths;
  filled?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="inline-block shrink-0 align-middle"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
