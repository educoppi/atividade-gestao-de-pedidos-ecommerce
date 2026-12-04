import { useId } from 'react';

const CONTROLE =
  'mt-1 block min-h-10 w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900';

/** Rótulo, controle e mensagem de erro ligados entre si para leitores de tela. */
export function FormField({
  label,
  error,
  hint,
  as: Controle = 'input',
  className = '',
  children,
  ...props
}) {
  const id = useId();
  const idErro = `${id}-erro`;
  const idDica = `${id}-dica`;
  const descricao = [hint && idDica, error && idErro].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium text-slate-800">
        {label}
      </label>
      <Controle
        id={id}
        className={`${CONTROLE} ${error ? 'border-red-700' : 'border-slate-500'}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={descricao}
        {...props}
      >
        {children}
      </Controle>
      {hint && (
        <p id={idDica} className="mt-1 text-xs text-slate-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={idErro} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
