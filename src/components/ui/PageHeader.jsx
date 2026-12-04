import { useEffect } from 'react';

export function PageHeader({ titulo, children }) {
  useEffect(() => {
    document.title = `${titulo} — Gestão de Pedidos`;
  }, [titulo]);

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold sm:text-3xl">{titulo}</h1>
      {children}
    </div>
  );
}
