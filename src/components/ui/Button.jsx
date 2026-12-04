const BASE =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTES = {
  primario: 'bg-indigo-700 text-white hover:bg-indigo-800',
  secundario: 'border border-slate-400 bg-white text-slate-800 hover:bg-slate-100',
  perigo: 'bg-red-700 text-white hover:bg-red-800',
};

/** Permite que um <Link> tenha a mesma aparência de um botão. */
export const classesBotao = (variante = 'primario') => `${BASE} ${VARIANTES[variante]}`;

export function Button({ variante = 'primario', className = '', type = 'button', ...props }) {
  return <button type={type} className={`${classesBotao(variante)} ${className}`} {...props} />;
}
