import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRegistration } from '../services/useRegistration';
import { logout, request } from '../services/api';
export default function DeleteAccount() {
  const enabled = useRegistration('deletion');
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  async function remove(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const password = new FormData(form).get('password');
    form.reset();
    setBusy(true);
    setError('');
    try {
      await request('/account', 'DELETE', { password });
      logout();
      location.replace('/');
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Não foi possível confirmar a exclusão.',
      );
      setBusy(false);
    }
  }
  return (
    <section
      aria-label="Dados da conta"
      className="mt-6 w-full space-y-4 text-center"
    >
      <Link to="/privacy" className="underline block">
        Privacidade e dados
      </Link>
      {!enabled ? null : open ? (
        <form
          onSubmit={remove}
          className="bg-white rounded-xl border p-4 space-y-4"
        >
          <p>
            Esta ação apaga sua conta, favoritos, progresso e histórico. Não há
            como desfazer.
          </p>
          <label className="block">
            Senha atual
            <input
              className="block w-full border border-gray-600 rounded p-2"
              autoComplete="current-password"
              required
              maxLength={128}
              type="password"
              name="password"
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button
            type="button"
            disabled={busy}
            className="p-3 underline"
            onClick={() => {
              setError('');
              setOpen(false);
            }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-red-800 text-white p-3"
          >
            {busy ? 'Excluindo…' : 'Excluir definitivamente'}
          </button>
        </form>
      ) : (
        <button
          className="p-3 text-red-800 underline"
          onClick={() => setOpen(true)}
        >
          Excluir minha conta
        </button>
      )}
    </section>
  );
}
