import { Button } from './Button.jsx';

export function Spinner({ texto = 'Carregando…' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-12 text-slate-700">
      <span
        aria-hidden="true"
        className="size-6 animate-spin rounded-full border-4 border-slate-300 border-t-indigo-700"
      />
      {texto}
    </div>
  );
}

export function ErrorMessage({ erro, onTentarNovamente }) {
  return (
    <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-900">
      <p>{erro?.message ?? 'Algo deu errado.'}</p>
      {onTentarNovamente && (
        <Button variante="secundario" className="mt-3" onClick={onTentarNovamente}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ titulo, children }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-400 bg-white p-8 text-center">
      <p className="font-semibold">{titulo}</p>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

/** Mostra carregamento ou erro e só então renderiza o conteúdo com os dados. */
export function AsyncContent({ estado, children }) {
  if (estado.carregando) return <Spinner />;
  if (estado.erro) return <ErrorMessage erro={estado.erro} onTentarNovamente={estado.recarregar} />;
  return children(estado.dados);
}
