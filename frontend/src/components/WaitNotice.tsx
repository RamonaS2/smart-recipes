import { useEffect, useState } from 'react';

export default function WaitNotice() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 1500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <p role="status" className="text-sm text-charcoal bg-white text-center">
      {slow
        ? 'O serviço pode estar iniciando. Aguarde até 90 segundos sem reenviar.'
        : ''}
    </p>
  );
}
