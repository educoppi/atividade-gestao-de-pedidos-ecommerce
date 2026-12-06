export function Card({ as: Elemento = 'div', className = '', ...props }) {
  return (
    <Elemento
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}
      {...props}
    />
  );
}
