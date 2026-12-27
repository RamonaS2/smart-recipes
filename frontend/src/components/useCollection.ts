import { useState, useEffect } from 'react';
export function useCollection<T>(
  load: (page: number) => Promise<{ items: T[]; hasMore: boolean }>,
) {
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [result, setResult] = useState<{ items: T[]; hasMore: boolean }>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  function go(next: number) {
    setFailed(false);
    setResult(undefined);
    setPage(next);
    refresh((n) => n + 1);
  }
  useEffect(() => {
    let active = true;
    load(page)
      .then((data) => {
        if (!active) return;
        if (!data.items.length && page > 1) setPage(page - 1);
        else setResult(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [page, revision, load]);
  async function remove(action: () => Promise<unknown>) {
    setBusy(true);
    try {
      await action();
      go(result?.items.length === 1 && page > 1 ? page - 1 : page);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return { page, go, result, failed, busy, remove };
}
